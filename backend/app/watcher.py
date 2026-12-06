"""Папка «входящие»: каждые IMPORT_POLL_SECONDS секунд забирает новые CSV и загружает их в базу.

Файл загружен — переезжает в processed/, не загружен — в failed/ рядом с пояснением .txt.
Чтобы не схватить файл, который ещё копируется, берутся только файлы, не менявшиеся 10 секунд.
"""
import logging
import shutil
import time
from datetime import datetime

from . import packer
from .config import FAILED, INBOX, POLL_SECONDS, PROCESSED
from .db import ensure_schema
from .importer import import_many

log = logging.getLogger('importer')


def ready_files():
    now = time.time()
    return [p for p in sorted(INBOX.glob('*')) if p.is_file() and p.suffix.lower() == '.csv' and now - p.stat().st_mtime > 10]


def run_once():
    files = ready_files()
    if not files:
        return []
    results = import_many(files, source='inbox')
    stamp = datetime.now().strftime('%Y%m%d-%H%M%S')
    by_name = {r['file']: r for r in results}
    for p in files:
        r = by_name.get(p.name, {})
        dest = (PROCESSED if r.get('status') == 'ok' else FAILED) / ('%s_%s' % (stamp, p.name))
        shutil.move(str(p), dest)
        if r.get('status') != 'ok':
            dest.with_suffix('.txt').write_text('Файл не загружен: %s\nПодробности: GET /api/imports/%s/rejected\n' % (r.get('message') or 'причина неизвестна', r.get('batch')), encoding='utf-8')
        log.info('%s: %s, добавлено %s, обновлено %s, отклонено %s. %s', p.name, r.get('status'), r.get('inserted', 0), r.get('updated', 0),
                 r.get('rejected', 0), r.get('message') or '')
    if any(r['status'] == 'ok' for r in results):
        try:
            packer.get()   # заранее собрать данные для фронта новой версии
        except Exception as e:
            log.warning('Не удалось собрать данные для фронта: %s', e)
    return results


def main():
    logging.basicConfig(level=logging.INFO, format='%(asctime)s %(message)s')
    for d in (INBOX, PROCESSED, FAILED):
        d.mkdir(parents=True, exist_ok=True)
    while True:
        try:
            ensure_schema()
            break
        except Exception as e:
            log.info('Жду базу данных: %s', e)
            time.sleep(3)
    log.info('Слежу за папкой %s каждые %d с', INBOX, POLL_SECONDS)
    while True:
        try:
            run_once()
        except Exception as e:
            log.exception('Ошибка загрузки: %s', e)
        time.sleep(POLL_SECONDS)


if __name__ == '__main__':
    main()
