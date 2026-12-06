import os
from pathlib import Path

DATABASE_URL = os.environ.get('DATABASE_URL', 'postgresql://punkt:punkt@localhost:5432/punkt')
DATA_DIR = Path(os.environ.get('DATA_DIR', '/data'))
INBOX = DATA_DIR / 'inbox'
PROCESSED = DATA_DIR / 'processed'
FAILED = DATA_DIR / 'failed'
CACHE = DATA_DIR / 'cache'
# загрузка файла через API разрешена только с этим токеном; пустой — загрузка через API выключена
IMPORT_TOKEN = os.environ.get('IMPORT_TOKEN', '')
# если отклонено больше этой доли строк, файл не загружается целиком
MAX_REJECTED_SHARE = float(os.environ.get('MAX_REJECTED_SHARE', '0.05'))
POLL_SECONDS = int(os.environ.get('IMPORT_POLL_SECONDS', '60'))
CORS_ORIGINS = [o for o in os.environ.get('CORS_ORIGINS', '').split(',') if o]
API_READ_ONLY = os.environ.get('API_READ_ONLY', '0') == '1'
