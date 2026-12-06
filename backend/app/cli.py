"""Команды для администратора.

  python -m app.cli import файл.csv [файл2.csv ...]   загрузить CSV (справочники загрузятся первыми)
  python -m app.cli status                             данные в базе и последние загрузки
  python -m app.cli rebuild                            пересобрать данные для фронта
"""
import sys

from . import packer
from .db import connect, data_version, ensure_schema
from .importer import import_many


def main(argv):
    if not argv or argv[0] in ('-h', '--help'):
        print(__doc__)
        return 0
    ensure_schema()
    cmd = argv[0]
    if cmd == 'import':
        res = import_many(argv[1:], source='cli')
        for r in res:
            print('%-28s %-8s %-12s строк %-8s добавлено %-8s обновлено %-8s без изменений %-8s отклонено %-6s %s' % (
                r['file'], r['status'], r.get('kind') or '', r.get('total', 0), r.get('inserted', 0), r.get('updated', 0),
                r.get('unchanged', 0), r.get('rejected', 0), r.get('message') or ''))
        if any(r['status'] == 'ok' for r in res):
            m, blob = packer.get()
            print('Данные для фронта: версия %d, %d записей, %d КБ' % (m['version'], m['n'], len(blob) // 1024))
        return 0 if all(r['status'] == 'ok' for r in res) else 1
    if cmd == 'status':
        with connect() as conn, conn.cursor() as cur:
            v, upd = data_version(cur)
            cur.execute('SELECT count(*), min(departure_date), max(departure_date) FROM train_events')
            n, d0, d1 = cur.fetchone()
            print('Версия данных %d (%s). Событий: %d, с %s по %s.' % (v, upd, n, d0, d1))
            cur.execute('SELECT id, file_name, status, rows_inserted, rows_updated, rows_rejected, finished_at, message FROM import_batches ORDER BY id DESC LIMIT 10')
            for r in cur.fetchall():
                print(' #%-4s %-28s %-7s +%-7s ~%-7s отклонено %-6s %s %s' % (r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7] or ''))
        return 0
    if cmd == 'rebuild':
        m, blob = packer.get(force=True)
        print('Готово: версия %d, %d записей, %d КБ' % (m['version'], m['n'], len(blob) // 1024))
        return 0
    print('Неизвестная команда: %s\n%s' % (cmd, __doc__))
    return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
