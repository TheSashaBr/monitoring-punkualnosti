"""Загрузка CSV в базу: определение вида файла, проверка строк, запись без дублей.

Один файл — одна запись в import_batches. Данные файла пишутся одной транзакцией:
либо загружено всё, что прошло проверку, либо ничего (если ошибок слишком много).
"""
import csv
import io
import json
from pathlib import Path

import numpy as np
import pandas as pd

from .config import MAX_REJECTED_SHARE
from .db import connect

NAMES = json.loads((Path(__file__).resolve().parent / 'names.json').read_text(encoding='utf-8'))

KINDS = {
    'events': {'departure_date', 'train_number', 'station_code', 'train_type', 'planned_arrival', 'planned_departure',
               'actual_arrival', 'actual_departure', 'fully_cancelled', 'company_code', 'cause_code'},
    'stations': {'station_code', 'station_name', 'road', 'geo_lat', 'geo_lon'},
    'carriers': {'company_code', 'company_name'},
    'causes': {'cause_code', 'cause_description_ru'},
    'train_types': {'type_code', 'type_name_ru'},
    'cancellation_codes': {'level', 'code', 'description_ru'},
    'calendar': {'date', 'year', 'month', 'day_of_week'},
}
# справочники загружаются раньше событий
ORDER = ['stations', 'carriers', 'causes', 'train_types', 'cancellation_codes', 'calendar', 'events']
KIND_RU = {'events': 'события движения', 'stations': 'станции', 'carriers': 'перевозчики', 'causes': 'причины',
           'train_types': 'типы поездов', 'cancellation_codes': 'коды отмен', 'calendar': 'календарь'}
EVENT_COLS = ['departure_date', 'train_number', 'station_code', 'route_sequence', 'train_type', 'type_code',
              'planned_arrival', 'planned_departure', 'actual_arrival', 'actual_departure',
              'fully_cancelled', 'station_cancelled', 'company_code', 'cause_code', 'delay_relative_min']
TS_COLS = ['planned_arrival', 'planned_departure', 'actual_arrival', 'actual_departure']
CANCEL_FLAGS = {'N', 'Y', 'P', 'B'}
MAX_SAVED_REJECTS = 1000


class ImportError_(Exception):
    """Файл нельзя загрузить: понятное сообщение для журнала."""


def read_csv(path):
    raw = Path(path).read_bytes()
    for enc in ('utf-8-sig', 'cp1251'):
        try:
            text = raw.decode(enc)
            break
        except UnicodeDecodeError:
            continue
    else:
        raise ImportError_('Не удалось прочитать файл: кодировка не UTF-8 и не Windows-1251.')
    head = text[:4096].splitlines()[0] if text.strip() else ''
    if not head:
        raise ImportError_('Файл пустой.')
    sep = ';' if head.count(';') > head.count(',') else ','
    df = pd.read_csv(io.StringIO(text), sep=sep, dtype=str, keep_default_na=False, na_values=[''], skipinitialspace=True)
    df.columns = [c.strip().lower() for c in df.columns]
    for c in df.columns:
        df[c] = df[c].str.strip()
        df.loc[df[c] == '', c] = np.nan
    return df


def detect(df):
    cols = set(df.columns)
    for kind in ORDER:
        if KINDS[kind] <= cols:
            return kind
    raise ImportError_('Не понятно, что это за файл: нет нужных колонок. Колонки в файле: ' + ', '.join(df.columns[:12]))


def kind_of_file(path):
    try:
        return detect(read_csv(path))
    except Exception:
        return None


def _dates(s):
    a = pd.to_datetime(s, format='%d.%m.%Y', errors='coerce')
    b = pd.to_datetime(s, format='%Y-%m-%d', errors='coerce')
    return a.fillna(b)


def _stamps(s):
    a = pd.to_datetime(s, format='%d.%m.%Y %H:%M', errors='coerce')
    for fmt in ('%d.%m.%Y %H:%M:%S', '%Y-%m-%d %H:%M', '%Y-%m-%d %H:%M:%S', '%Y-%m-%dT%H:%M:%S'):
        a = a.fillna(pd.to_datetime(s, format=fmt, errors='coerce'))
    return a


def _ints(s):
    v = pd.to_numeric(s, errors='coerce')
    ok = v.isna() | (v == v.round())
    return v, ok


# ---------------------------------------------------------------- журнал
def start_batch(file_name, source):
    with connect() as conn, conn.cursor() as cur:
        cur.execute('INSERT INTO import_batches (file_name, source) VALUES (%s, %s) RETURNING id', (file_name, source))
        bid = cur.fetchone()[0]
        conn.commit()
        return bid


def finish_batch(bid, status, kind=None, stats=None, message=None, rejects=None):
    stats = stats or {}
    with connect() as conn, conn.cursor() as cur:
        cur.execute('''UPDATE import_batches SET status=%s, kind=COALESCE(%s, kind), finished_at=now(), rows_total=%s, rows_inserted=%s,
                       rows_updated=%s, rows_unchanged=%s, rows_rejected=%s, message=%s WHERE id=%s''',
                    (status, kind, stats.get('total', 0), stats.get('inserted', 0), stats.get('updated', 0), stats.get('unchanged', 0),
                     stats.get('rejected', 0), message, bid))
        if rejects:
            with cur.copy('COPY rejected_rows (batch_id, line_no, reason, raw) FROM STDIN') as cp:
                for line, reason, raw in rejects[:MAX_SAVED_REJECTS]:
                    cp.write_row((bid, line, reason, json.dumps(raw, ensure_ascii=False)))
        conn.commit()


def bump_version(cur):
    cur.execute('UPDATE data_version SET version = version + 1, updated_at = now() WHERE id = 1')


# ---------------------------------------------------------------- справочники
def _ref(cur, kind, df):
    n = len(df)
    if kind == 'calendar':
        return {'total': n, 'unchanged': n}, 'Календарь не нужен: дашборд считает даты сам. Файл пропущен.'
    if kind == 'stations':
        bad = df.station_code.isna() | df.station_name.isna() | df.road.isna()
        df = df[~bad]
        for road in sorted(df.road.unique()):
            cur.execute('INSERT INTO roads (name) VALUES (%s) ON CONFLICT (name) DO NOTHING', (road,))
        lat = pd.to_numeric(df.geo_lat, errors='coerce'); lon = pd.to_numeric(df.geo_lon, errors='coerce')
        rows = [(r.station_code, r.station_name, r.road, None if pd.isna(a) else float(a), None if pd.isna(b) else float(b)) for r, a, b in zip(df.itertuples(), lat, lon)]
        sql = '''INSERT INTO stations (code, name, road_id, lat, lon) SELECT %s, %s, id, %s, %s FROM roads WHERE name = %s
                 ON CONFLICT (code) DO UPDATE SET name=EXCLUDED.name, road_id=EXCLUDED.road_id, lat=EXCLUDED.lat, lon=EXCLUDED.lon
                 WHERE (stations.name, stations.road_id, stations.lat, stations.lon) IS DISTINCT FROM (EXCLUDED.name, EXCLUDED.road_id, EXCLUDED.lat, EXCLUDED.lon)
                 RETURNING (xmax = 0)'''
        rows = [(c, nm, a, b, rd) for c, nm, rd, a, b in rows]
    elif kind == 'carriers':
        df = df[df.company_code.notna() & df.company_name.notna()]
        rows = [(r.company_code, r.company_name) for r in df.itertuples()]
        sql = '''INSERT INTO carriers (code, name) VALUES (%s, %s) ON CONFLICT (code) DO UPDATE SET name=EXCLUDED.name
                 WHERE carriers.name IS DISTINCT FROM EXCLUDED.name RETURNING (xmax = 0)'''
    elif kind == 'causes':
        df = df[df.cause_code.notna() & df.cause_description_ru.notna()]
        rows = [(r.cause_code, r.cause_description_ru, NAMES['cause_short'].get(r.cause_code)) for r in df.itertuples()]
        sql = '''INSERT INTO causes (code, name, short_name) VALUES (%s, %s, %s) ON CONFLICT (code) DO UPDATE SET name=EXCLUDED.name,
                 short_name=COALESCE(causes.short_name, EXCLUDED.short_name)
                 WHERE causes.name IS DISTINCT FROM EXCLUDED.name RETURNING (xmax = 0)'''
    elif kind == 'train_types':
        df = df[df.type_code.notna() & df.type_name_ru.notna()]
        rows = [(r.type_code, r.type_name_ru, NAMES['type_short'].get(r.type_code), NAMES['type_group'].get(r.type_code, 2)) for r in df.itertuples()]
        sql = '''INSERT INTO train_types (code, name, short_name, type_group) VALUES (%s, %s, %s, %s) ON CONFLICT (code) DO UPDATE SET name=EXCLUDED.name
                 WHERE train_types.name IS DISTINCT FROM EXCLUDED.name RETURNING (xmax = 0)'''
    elif kind == 'cancellation_codes':
        df = df[df.level.notna() & df.code.notna() & df.description_ru.notna()]
        rows = [(r.level, r.code, r.description_ru) for r in df.itertuples()]
        sql = '''INSERT INTO cancellation_codes (level, code, description) VALUES (%s, %s, %s) ON CONFLICT (level, code) DO UPDATE SET description=EXCLUDED.description
                 WHERE cancellation_codes.description IS DISTINCT FROM EXCLUDED.description RETURNING (xmax = 0)'''
    ins = upd = 0
    for row in rows:
        cur.execute(sql, row)
        r = cur.fetchone()
        if r is not None:
            ins += 1 if r[0] else 0
            upd += 0 if r[0] else 1
    rej = n - len(rows)
    st = {'total': n, 'inserted': ins, 'updated': upd, 'unchanged': len(rows) - ins - upd, 'rejected': rej}
    return st, ('Пропущено строк без кода или названия: %d.' % rej) if rej else None


# ---------------------------------------------------------------- события
def _check_events(cur, df):
    """Возвращает (годные строки, список отказов, заметки)."""
    n = len(df)
    reason = pd.Series([None] * n, index=df.index, dtype=object)

    def bad(mask, text):
        m = mask & reason.isna()
        if m.any():
            reason[m] = text if isinstance(text, str) else text[m]

    out = pd.DataFrame(index=df.index)
    out['departure_date'] = _dates(df.departure_date)
    bad(out.departure_date.isna(), 'нет даты отправления или неверный формат (нужно ДД.ММ.ГГГГ)')
    tn, ok = _ints(df.train_number)
    bad(tn.isna() | ~ok | (tn <= 0) | (tn > 2 ** 31 - 1), 'неверный номер поезда')
    out['train_number'] = tn
    cur.execute('SELECT code FROM stations'); st = {r[0] for r in cur.fetchall()}
    cur.execute('SELECT code FROM carriers'); co = {r[0] for r in cur.fetchall()}
    cur.execute('SELECT code FROM causes'); ca = {r[0] for r in cur.fetchall()}
    cur.execute('SELECT code FROM train_types'); ty = {r[0] for r in cur.fetchall()}
    bad(df.station_code.isna(), 'нет кода станции')
    bad(~df.station_code.isin(st), 'неизвестная станция ' + df.station_code.fillna('').astype(str))
    bad(df.company_code.isna(), 'нет кода перевозчика')
    bad(~df.company_code.isin(co), 'неизвестный перевозчик ' + df.company_code.fillna('').astype(str))
    bad(df.cause_code.notna() & ~df.cause_code.isin(ca), 'неизвестная причина ' + df.cause_code.fillna('').astype(str))
    bad(df.train_type.isna(), 'нет типа поезда')
    out['station_code'] = df.station_code
    out['company_code'] = df.company_code
    out['cause_code'] = df.cause_code
    out['train_type'] = df.train_type
    out['type_code'] = df.train_type.fillna('').str.split(',').str[0].str.strip()
    for c in TS_COLS:
        v = _stamps(df[c]) if c in df else pd.Series(pd.NaT, index=df.index)
        if c in df:
            bad(df[c].notna() & v.isna(), 'неверное время в колонке ' + c + ' (нужно ДД.ММ.ГГГГ ЧЧ:ММ)')
        out[c] = v
    fc = df.fully_cancelled.str.upper() if 'fully_cancelled' in df else pd.Series(np.nan, index=df.index)
    bad(fc.notna() & ~fc.isin(CANCEL_FLAGS), 'неверный признак отмены (нужно N, Y, P или B)')
    out['fully_cancelled'] = fc
    sc = df.station_cancelled.str.upper() if 'station_cancelled' in df else pd.Series(np.nan, index=df.index)
    out['station_cancelled'] = sc.where(sc.isna() | sc.isin({'N', 'Y', 'A', 'D', 'B', 'E', 'L', 'P'}))
    rs, ok = _ints(df.route_sequence) if 'route_sequence' in df else (pd.Series(np.nan, index=df.index), pd.Series(True, index=df.index))
    out['route_sequence'] = rs.where(ok)
    dr = pd.to_numeric(df.delay_relative_min, errors='coerce') if 'delay_relative_min' in df else pd.Series(np.nan, index=df.index)
    if 'delay_relative_min' in df:
        bad(df.delay_relative_min.notna() & dr.isna(), 'неверное значение delay_relative_min')
    out['delay_relative_min'] = dr.round()
    good = out[reason.isna()].copy()
    # одна и та же строка (дата, поезд, станция) несколько раз — остаётся последняя
    dup = good.duplicated(['departure_date', 'train_number', 'station_code'], keep='last')
    notes = []
    if dup.any():
        notes.append('Повторов в файле: %d, взяты последние версии строк.' % int(dup.sum()))
        good = good[~dup]
    new_types = sorted(set(good.type_code) - ty)
    rejects = [(int(i) + 2, reason[i], {k: (None if pd.isna(v) else v) for k, v in df.loc[i].items()}) for i in reason[reason.notna()].index]
    return good, rejects, new_types, notes


def _events(cur, df, bid):
    n = len(df)
    good, rejects, new_types, notes = _check_events(cur, df)
    if n and len(rejects) / n > MAX_REJECTED_SHARE:
        top = pd.Series([r[1].split(' ')[0] + ' ' + r[1].split(' ')[1] if ' ' in r[1] else r[1] for r in rejects]).value_counts().head(3)
        raise ImportError_('Отклонено %d из %d строк (больше %d%%). Частые причины: %s.' % (
            len(rejects), n, round(MAX_REJECTED_SHARE * 100), '; '.join('%s — %d' % (k, v) for k, v in top.items())), rejects)
    for code in new_types:
        cur.execute('INSERT INTO train_types (code, name, short_name, type_group) VALUES (%s, %s, %s, 2) ON CONFLICT DO NOTHING',
                    (code, 'Тип ' + code, 'Тип ' + code))
    if new_types:
        notes.append('Добавлены новые типы поездов: %s — проверьте их названия в справочнике.' % ', '.join(new_types))
    cur.execute('CREATE TEMP TABLE tmp_events (LIKE train_events INCLUDING DEFAULTS) ON COMMIT DROP')
    cols = EVENT_COLS + ['batch_id']
    with cur.copy('COPY tmp_events (%s) FROM STDIN' % ', '.join(cols)) as cp:
        for r in good.itertuples(index=False):
            row = []
            for c in EVENT_COLS:
                v = getattr(r, c)
                if v is None or (not isinstance(v, str) and pd.isna(v)):
                    row.append(None)
                elif c == 'departure_date':
                    row.append(v.date())
                elif c in TS_COLS:
                    row.append(v.to_pydatetime())
                elif c in ('train_number', 'route_sequence', 'delay_relative_min'):
                    row.append(int(v))
                else:
                    row.append(v)
            row.append(bid)
            cp.write_row(row)
    upd_cols = [c for c in EVENT_COLS if c not in ('departure_date', 'train_number', 'station_code')]
    cur.execute('''INSERT INTO train_events (%s) SELECT %s FROM tmp_events
                   ON CONFLICT (departure_date, train_number, station_code) DO UPDATE SET %s, batch_id = EXCLUDED.batch_id
                   WHERE (%s) IS DISTINCT FROM (%s)
                   RETURNING (xmax = 0)''' % (', '.join(cols), ', '.join(cols), ', '.join('%s = EXCLUDED.%s' % (c, c) for c in upd_cols),
                                               ', '.join('train_events.' + c for c in upd_cols), ', '.join('EXCLUDED.' + c for c in upd_cols)))
    res = cur.fetchall()
    ins = sum(1 for r in res if r[0]); upd = len(res) - ins
    if rejects:
        notes.insert(0, 'Отклонено строк: %d (их список — в журнале загрузки).' % len(rejects))
    st = {'total': n, 'inserted': ins, 'updated': upd, 'unchanged': len(good) - ins - upd, 'rejected': len(rejects)}
    return st, ' '.join(notes) or None, rejects


# ---------------------------------------------------------------- точка входа
def import_file(path, source='cli', file_name=None):
    """Загружает один CSV. Возвращает словарь с итогом; исключений наружу не бросает."""
    name = file_name or Path(path).name
    bid = start_batch(name, source)
    kind, rejects = None, []
    try:
        df = read_csv(path)
        kind = detect(df)
        with connect() as conn, conn.cursor() as cur:
            cur.execute('SELECT pg_advisory_xact_lock(777)')   # загрузки идут по одной
            if kind == 'events':
                stats, msg, rejects = _events(cur, df, bid)
            else:
                stats, msg = _ref(cur, kind, df)
            if stats.get('inserted') or stats.get('updated'):
                bump_version(cur)
            conn.commit()
        finish_batch(bid, 'ok', kind, stats, msg, rejects)
        return {'batch': bid, 'file': name, 'kind': kind, 'status': 'ok', 'message': msg, **stats}
    except ImportError_ as e:
        rejects = e.args[1] if len(e.args) > 1 else []
        finish_batch(bid, 'failed', kind, {'total': 0, 'rejected': len(rejects)}, e.args[0], rejects)
        return {'batch': bid, 'file': name, 'kind': kind, 'status': 'failed', 'message': e.args[0]}
    except Exception as e:  # неожиданная ошибка: в журнал, а не молча
        finish_batch(bid, 'failed', kind, None, 'Ошибка при загрузке: %s' % e)
        return {'batch': bid, 'file': name, 'kind': kind, 'status': 'failed', 'message': 'Ошибка при загрузке: %s' % e}


def import_many(paths, source='cli'):
    """Сначала справочники, потом события — чтобы станции и перевозчики уже были в базе."""
    keyed = sorted(paths, key=lambda p: (ORDER.index(kind_of_file(p)) if kind_of_file(p) in ORDER else 99, str(p)))
    return [import_file(p, source) for p in keyed]
