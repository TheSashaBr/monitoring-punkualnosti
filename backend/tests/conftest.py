"""Тесты загрузчика работают с настоящим PostgreSQL.

Нужна ОТДЕЛЬНАЯ пустая база, имя которой кончается на _test — перед тестами она очищается:
    TEST_DATABASE_URL=postgresql://punkt:пароль@localhost:5432/punkt_test pytest -q
Без переменной тесты пропускаются.
"""
import os
import sys
import tempfile
from pathlib import Path

import pytest

URL = os.environ.get('TEST_DATABASE_URL')
if URL:
    os.environ['DATABASE_URL'] = URL
    os.environ.setdefault('DATA_DIR', tempfile.mkdtemp(prefix='punkt-test-'))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))


@pytest.fixture(scope='session')
def db():
    if not URL:
        pytest.skip('TEST_DATABASE_URL не задан')
    if not URL.rsplit('/', 1)[-1].split('?')[0].endswith('_test'):
        pytest.exit('TEST_DATABASE_URL должен указывать на базу с именем *_test — она будет очищена')
    from app.db import connect, ensure_schema
    with connect(autocommit=True) as conn:
        conn.execute('DROP SCHEMA public CASCADE')
        conn.execute('CREATE SCHEMA public')
    ensure_schema()
    return connect


def write(tmp_path, name, text):
    p = tmp_path / name
    p.write_text(text.strip() + '\n', encoding='utf-8')
    return p
