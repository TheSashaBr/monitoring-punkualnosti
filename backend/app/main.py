"""HTTP API дашборда «Мониторинг пунктуальности»."""
import base64
import binascii
import hmac
import os
import secrets
import time
import shutil
import tempfile
import threading
from pathlib import Path

from fastapi import FastAPI, File, Header, HTTPException, Request, Response, UploadFile
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.responses import HTMLResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

from .password import verify
from starlette.concurrency import run_in_threadpool
import asyncio

from . import cancellations as cancellation_predictions
from . import packer
from .config import API_READ_ONLY, CORS_ORIGINS, IMPORT_TOKEN
from .db import connect, data_version, ensure_schema
from .importer import import_file

app = FastAPI(title='Мониторинг пунктуальности', version='1.0', docs_url=None, redoc_url=None, openapi_url='/api/openapi.json')
app.add_middleware(GZipMiddleware, minimum_size=2000)
if CORS_ORIGINS:
    app.add_middleware(CORSMiddleware, allow_origins=CORS_ORIGINS, allow_methods=['GET', 'POST'], allow_headers=['*'])


def _password_hash():
    try:
        salt, expected = map(bytes.fromhex, os.environ.get('API_PASSWORD_HASH', '').split(':'))
        if len(salt) == 16 and len(expected) == 32:
            return salt, expected
    except ValueError:
        pass
    raise RuntimeError('Настройте пароль через python3 backend/app/password.py.')


_password_salt, _expected_hash = _password_hash()
_password_workers = asyncio.Semaphore(2)


# Один worker в текущем развёртывании. Перезапуск отзывает все его сессии.
_session_key = secrets.token_bytes(32)
_session_seconds = 8 * 60 * 60
_cookie_name = 'punkt_session'


def _sign(ticket):
    return hmac.digest(_session_key, ticket.encode('ascii'), 'sha256').hex()


def _valid_session(token):
    ticket, _, signature = token.rpartition('.')
    expiry, _, nonce = ticket.partition('.')
    return (len(expiry) == 10 and expiry.isascii() and expiry.isdigit()
            and int(expiry) > time.time() and len(nonce) == 32 and nonce.isascii()
            and signature.isascii() and hmac.compare_digest(_sign(ticket), signature))


def _request_password(request, allow_basic):
    scheme, _, value = request.headers.get('authorization', '').partition(' ')
    if scheme.lower() == 'bearer':
        return value
    if allow_basic and scheme.lower() == 'basic' and len(value) == 32:
        try:
            user, _, password = base64.b64decode(value, validate=True).decode('ascii').partition(':')
            if user == 'viewer':
                return password
        except (ValueError, binascii.Error):
            pass
    return ''


@app.middleware('http')
async def require_access(request: Request, call_next):
    path = request.scope['path']
    site = path.startswith('/site-api/')
    login = path == '/site-api/session' and request.method == 'POST'
    accepted = False
    if site and not login:
        accepted = _valid_session(request.cookies.get(_cookie_name, ''))
        if accepted and request.method not in ('GET', 'HEAD', 'OPTIONS'):
            accepted = request.headers.get('x-requested-with') == 'punkt-site'
    else:
        value = _request_password(request, allow_basic=not site)
        if len(value) == 16:
            async with _password_workers:
                accepted = await run_in_threadpool(verify, value, _password_salt, _expected_hash)
    if not accepted:
        return Response(status_code=401, headers={'WWW-Authenticate': 'Bearer', 'Cache-Control': 'no-store'})
    if login:
        ticket = f'{int(time.time()) + _session_seconds}.{secrets.token_hex(16)}'
        response = Response(status_code=204)
        local_http = request.url.scheme == 'http' and request.url.hostname in ('localhost', '127.0.0.1', '::1')
        response.set_cookie(_cookie_name, ticket + '.' + _sign(ticket), httponly=True,
                            secure=not local_http, samesite='strict', path='/')
    else:
        if site:
            # Те же обработчики данных, отдельная проверка доступа для сайта.
            request.scope['site_session'] = True
            request.scope['path'] = '/api/' + path[len('/site-api/'):]
            request.scope['raw_path'] = request.scope['path'].encode()
        response = await call_next(request)
    response.headers['Cache-Control'] = 'no-store'
    return response


@app.get('/api/docs', include_in_schema=False)
def docs(request: Request):
    web = request.scope.get('site_session', False)
    prefix = '/site-api' if web else '/api'
    page = get_swagger_ui_html(openapi_url=prefix + '/openapi.json', title=app.title).body.decode()
    if web:
        interceptor = """requestInterceptor: function(req) {
            const url = new URL(req.url, location.href);
            if (url.origin === location.origin && url.pathname.startsWith('/api/')) {
                url.pathname = '/site-api/' + url.pathname.slice(5);
                req.url = url.href;
            }
            if (url.origin === location.origin) req.headers['X-Requested-With'] = 'punkt-site';
            return req;
        },"""
        page = page.replace('SwaggerUIBundle({', 'SwaggerUIBundle({' + interceptor)
    return HTMLResponse(page)


@app.get('/api/auth', include_in_schema=False)
def authenticated():
    return Response(status_code=204)


@app.on_event('startup')
def startup():
    if API_READ_ONLY:
        with connect() as conn, conn.cursor() as cur:
            data_version(cur)
    else:
        ensure_schema()
    # собрать данные для фронта заранее, чтобы первый посетитель не ждал
    threading.Thread(target=_warm, daemon=True).start()


def _warm():
    try:
        packer.get()
    except Exception:
        pass


def _etag(version):
    return '"v%d"' % version


@app.get('/api/health')
def health():
    try:
        with connect() as conn, conn.cursor() as cur:
            version, updated = data_version(cur)
            cur.execute('SELECT count(*), min(departure_date), max(departure_date) FROM train_events')
            n, d0, d1 = cur.fetchone()
            cur.execute("SELECT id, file_name, status, finished_at FROM import_batches ORDER BY id DESC LIMIT 1")
            last = cur.fetchone()
    except Exception as e:
        raise HTTPException(503, 'База данных недоступна: %s' % e)
    return {'status': 'ok', 'version': version, 'events': n, 'first': d0, 'last': d1, 'updated_at': updated,
            'last_import': None if not last else {'id': last[0], 'file': last[1], 'status': last[2], 'finished_at': last[3]}}


def _cached(request, version, body, media):
    tag = _etag(version)
    headers = {'ETag': tag, 'Cache-Control': 'no-cache'}
    if request.headers.get('if-none-match') == tag:
        return Response(status_code=304, headers=headers)
    return Response(content=body, media_type=media, headers=headers)


@app.get('/api/meta')
def meta(request: Request):
    """Справочники и параметры данных: дороги, станции с координатами, перевозчики, причины, типы, период."""
    try:
        m, _ = packer.get()
    except LookupError as e:
        raise HTTPException(404, str(e))
    import json
    return _cached(request, m['version'], json.dumps(m, ensure_ascii=False, separators=(',', ':')).encode('utf-8'), 'application/json')


@app.get('/api/pack.bin')
def pack(request: Request):
    """Все события в сжатом бинарном виде для расчётов на фронте."""
    try:
        m, blob = packer.get()
    except LookupError as e:
        raise HTTPException(404, str(e))
    return _cached(request, m['version'], blob, 'application/octet-stream')


@app.get('/api/cancellations')
def cancellations():
    return cancellation_predictions.current()


@app.get('/api/imports')
def imports(limit: int = 20):
    """Журнал загрузок: последние файлы и их итог."""
    with connect() as conn, conn.cursor() as cur:
        cur.execute('''SELECT id, file_name, kind, source, status, started_at, finished_at, rows_total, rows_inserted, rows_updated,
                              rows_unchanged, rows_rejected, message FROM import_batches ORDER BY id DESC LIMIT %s''', (min(max(limit, 1), 200),))
        cols = [c.name for c in cur.description]
        return [dict(zip(cols, r)) for r in cur.fetchall()]


@app.get('/api/imports/{batch_id}/rejected')
def rejected(batch_id: int, limit: int = 100):
    """Отклонённые строки файла: номер строки, причина и исходные значения."""
    with connect() as conn, conn.cursor() as cur:
        cur.execute('SELECT line_no, reason, raw FROM rejected_rows WHERE batch_id = %s ORDER BY line_no LIMIT %s', (batch_id, min(max(limit, 1), 1000)))
        return [{'line': r[0], 'reason': r[1], 'row': r[2]} for r in cur.fetchall()]


@app.post('/api/imports')
def upload(file: UploadFile = File(...), x_import_token: str = Header(default='')):
    """Загрузка CSV через API. Нужен заголовок X-Import-Token с токеном из настроек сервера."""
    if API_READ_ONLY:
        raise HTTPException(403, 'База подключена в режиме чтения.')
    if not IMPORT_TOKEN:
        raise HTTPException(403, 'Загрузка через API выключена: на сервере не задан IMPORT_TOKEN.')
    if not hmac.compare_digest(x_import_token, IMPORT_TOKEN):
        raise HTTPException(401, 'Неверный токен загрузки.')
    name = Path(file.filename or 'upload.csv').name
    if not name.lower().endswith('.csv'):
        raise HTTPException(400, 'Нужен файл .csv')
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / name
        with path.open('wb') as f:
            shutil.copyfileobj(file.file, f)
        res = import_file(path, source='api', file_name=name)
    if res['status'] == 'ok':
        threading.Thread(target=_warm, daemon=True).start()
    return res
