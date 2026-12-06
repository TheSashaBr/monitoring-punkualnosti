from contextlib import contextmanager
from pathlib import Path
import psycopg
from .config import DATABASE_URL

SCHEMA = Path(__file__).resolve().parent / 'schema.sql'


@contextmanager
def connect(autocommit=False):
    conn = psycopg.connect(DATABASE_URL, autocommit=autocommit)
    try:
        yield conn
    finally:
        conn.close()


def ensure_schema():
    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute('SELECT pg_advisory_lock(424242)')
            try:
                cur.execute(SCHEMA.read_text(encoding='utf-8'))
                conn.commit()
            finally:
                cur.execute('SELECT pg_advisory_unlock(424242)')
                conn.commit()


def data_version(cur):
    cur.execute('SELECT version, updated_at FROM data_version WHERE id = 1')
    row = cur.fetchone()
    return (row[0], row[1]) if row else (0, None)
