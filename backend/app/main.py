"""HTTP API дашборда «Мониторинг пунктуальности»."""
import hmac
import shutil
import tempfile
import threading
from pathlib import Path

from fastapi import FastAPI, File, Header, HTTPException, Request, Response, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

from . import packer
from .config import API_READ_ONLY, CORS_ORIGINS, IMPORT_TOKEN
from .db import connect, data_version, ensure_schema
from .importer import import_file

app = FastAPI(title='Мониторинг пунктуальности', version='1.0', docs_url='/api/docs', openapi_url='/api/openapi.json')
app.add_middleware(GZipMiddleware, minimum_size=2000)
if CORS_ORIGINS:
    app.add_middleware(CORSMiddleware, allow_origins=CORS_ORIGINS, allow_methods=['GET', 'POST'], allow_headers=['*'])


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
