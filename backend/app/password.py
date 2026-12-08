"""Настройка пароля сайта из корня проекта: python3 backend/app/password.py."""
import getpass
import hashlib
import hmac
import os
import secrets
import tempfile
from pathlib import Path


def valid(value):
    return len(value) == 16 and all('!' <= char <= '~' for char in value)


def digest(password, salt):
    return hashlib.pbkdf2_hmac('sha256', password.encode(), salt, 600_000)


def verify(password, salt, expected):
    return valid(password) and hmac.compare_digest(digest(password, salt), expected)


def configure(password):
    if not valid(password):
        raise ValueError('Нужно ровно 16 печатных ASCII-символов без пробелов.')
    salt = secrets.token_bytes(16)
    verifier = salt.hex() + ':' + digest(password, salt).hex()
    root = Path(__file__).resolve().parents[2]
    for path in (root / '.env', root / '.local-db/site.env'):
        if not path.is_file():
            if path.name == '.env':
                raise SystemExit('Сначала скопируйте .env.example в .env.')
            continue
        lines = [line for line in path.read_text().splitlines()
                 if not line.removeprefix('export ').startswith(('API_PASSWORD=', 'API_PASSWORD_HASH='))]
        prefix = 'export ' if path.name == 'site.env' else ''
        lines.append(prefix + 'API_PASSWORD_HASH=' + verifier)
        with tempfile.NamedTemporaryFile('w', dir=path.parent, delete=False) as tmp:
            tmp.write('\n'.join(lines) + '\n')
        os.replace(tmp.name, path)


if __name__ == '__main__':
    value = getpass.getpass('Новый пароль API (16 символов): ')
    if value != getpass.getpass('Повторите пароль: '):
        raise SystemExit('Пароли различаются.')
    configure(value)
    print('Проверочное значение сохранено. Перезапустите API.')
