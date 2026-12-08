#!/bin/zsh
set -eu
cd -- "${0:A:h}"
pg_ctl=/Library/PostgreSQL/18/bin/pg_ctl
if ! "$pg_ctl" -D .local-db/cluster status >/dev/null; then
  "$pg_ctl" -D .local-db/cluster -l .local-db/postgres.log start
fi
source .local-db/site.env
echo 'Сайт: http://127.0.0.1:8000/ — для остановки сайта нажмите Ctrl+C.'
exec .local-db/venv/bin/python -m uvicorn local_site:app --app-dir backend --host 127.0.0.1 --port 8000
