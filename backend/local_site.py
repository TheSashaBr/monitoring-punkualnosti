"""Локальный предпросмотр сборки сайта с тем же API и сессией, что в Docker."""
from pathlib import Path

from starlette.requests import Request
from starlette.responses import FileResponse, Response

from app.main import app as api, _cookie_name, _valid_session

DIST = Path(__file__).resolve().parents[1] / 'frontend' / 'dist'
PUBLIC = {'login.html', 'password.js'} | {
    p.name for mask in ('app.*.js', 'app.*.css') for p in DIST.glob(mask)
}


async def app(scope, receive, send):
    if scope['type'] != 'http' or scope['path'].startswith(('/api/', '/site-api/')):
        return await api(scope, receive, send)
    name = scope['path'][1:] or 'index.html'
    headers = {'Cache-Control': 'no-store'}
    if scope['method'] not in ('GET', 'HEAD'):
        response = Response(status_code=405, headers=headers)
    elif name in PUBLIC:
        response = FileResponse(DIST / name, headers=headers)
    elif name in ('index.html', 'cancellations.html'):
        session = Request(scope).cookies.get(_cookie_name, '')
        response = (FileResponse(DIST / name, headers=headers) if _valid_session(session)
                    else FileResponse(DIST / 'login.html', status_code=401, headers=headers))
    else:
        response = Response(status_code=404, headers=headers)
    await response(scope, receive, send)
