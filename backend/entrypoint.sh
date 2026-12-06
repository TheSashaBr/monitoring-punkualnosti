#!/bin/sh
# Папка data примонтирована с сервера: даём к ней доступ пользователю app и запускаем всё от него, а не от root.
set -e
mkdir -p /data/inbox /data/processed /data/failed /data/cache
chown -R app:app /data 2>/dev/null || true
exec setpriv --reuid=app --regid=app --init-groups "$@"
