"""Сборка данных для фронта: все события в компактном бинарном виде.

Формат тот же, что во встроенной версии дашборда: колонки по байтовым слоям, расписание вынесено
в словарь, всё сжато zlib. Фронт распаковывает его один раз и дальше считает сам.
Результат кешируется по версии данных: пересобирается только после новой загрузки.
"""
import io
import json
import threading
import zlib

import numpy as np
import pandas as pd

from .config import CACHE
from .db import connect, data_version

_lock = threading.Lock()
_mem = {}


def _planes(a, w):
    b = np.asarray(a).astype('<i4').tobytes()
    arr = np.frombuffer(b, dtype='u1').reshape(-1, 4)
    return b''.join(arr[:, k].tobytes() for k in range(w))


def _query(cur, sql):
    buf = io.BytesIO()
    with cur.copy('COPY (%s) TO STDOUT WITH (FORMAT csv, HEADER true)' % sql) as cp:
        for chunk in cp:
            buf.write(chunk)
    buf.seek(0)
    return pd.read_csv(buf, dtype=str, keep_default_na=False, na_values=[''])


def build(cur):
    version, _ = data_version(cur)
    st = _query(cur, 'SELECT s.code, s.name, r.name AS road, s.lat, s.lon FROM stations s JOIN roads r ON r.id = s.road_id ORDER BY s.pos')
    ca = _query(cur, 'SELECT code, name, short_name FROM causes ORDER BY pos')
    ty = _query(cur, 'SELECT code, name, short_name, type_group FROM train_types ORDER BY pos')
    # перевозчики с одинаковым названием (разные коды) показываются одним пунктом
    co = _query(cur, '''SELECT c.name, count(*) AS n FROM carriers c JOIN train_events e ON e.company_code = c.code
                        GROUP BY c.name ORDER BY n DESC, c.name''')
    code_name = dict(cur.execute('SELECT code, name FROM carriers').fetchall())
    ev = _query(cur, '''SELECT departure_date, train_number, station_code, type_code, company_code, cause_code, fully_cancelled,
                               planned_arrival, planned_departure, actual_arrival, actual_departure, delay_relative_min FROM train_events''')
    if ev.empty:
        raise LookupError('В базе пока нет событий движения. Загрузите CSV.')
    roads = sorted(st.road.unique())
    road_idx = {r: i for i, r in enumerate(roads)}
    st_idx = {c: i for i, c in enumerate(st.code)}
    name_idx = {nm: i for i, nm in enumerate(co.name)}
    co_idx = {c: name_idx[nm] for c, nm in code_name.items() if nm in name_idx}
    ca_idx = {c: i + 1 for i, c in enumerate(ca.code)}
    ty_idx = {c: i for i, c in enumerate(ty.code)}

    d = pd.to_datetime(ev.departure_date)
    y0 = int(d.min().year)
    base = pd.Timestamp(y0, 1, 1)
    nd = int((d.max() - base).days) + 1
    t = {c: pd.to_datetime(ev[c]) for c in ('planned_arrival', 'planned_departure', 'actual_arrival', 'actual_departure')}
    first = t['planned_arrival'].isna()
    plan = t['planned_arrival'].where(~first, t['planned_departure'])
    delay = ((t['actual_arrival'] - t['planned_arrival']).where(~first, t['actual_departure'] - t['planned_departure'])).dt.total_seconds() / 60
    x = pd.DataFrame({
        'di': (d - base).dt.days.astype(int).values,
        'train': ev.train_number.astype(int).values,
        'st': ev.station_code.map(st_idx).astype(int).values,
        'co': ev.company_code.map(co_idx).astype(int).values,
        'ty': ev.type_code.map(ty_idx).fillna(0).astype(int).values,
        'kind': first.astype(int).values,
        'plan': (plan.dt.hour * 60 + plan.dt.minute).fillna(-1).astype(int).values,
        'dl': delay.round().clip(-32000, 32000).fillna(-32768).astype(int).values,
        'rel': pd.to_numeric(ev.delay_relative_min).clip(0, 32000).fillna(-1).astype(int).values,
        'ca': ev.cause_code.map(ca_idx).fillna(0).astype(int).values,
        'fc': ev.fully_cancelled.map({'N': 0, 'Y': 1, 'P': 2, 'B': 3}).fillna(4).astype(int).values})
    key = pd.MultiIndex.from_arrays([x.train, x.st, x.kind, x.plan, x.co, x.ty])
    codes, uniq = pd.factorize(key, sort=True)
    x = x.assign(key=codes).sort_values(['di', 'key'], kind='stable').reset_index(drop=True)
    n, nkey = len(x), len(uniq)
    cnt = np.bincount(x.di.values, minlength=nd)
    u = pd.DataFrame(list(uniq), columns=['train', 'st', 'kind', 'plan', 'co', 'ty'])
    if cnt.max() >= 65536 or u.train.max() >= 2 ** 24 or nkey >= 2 ** 24:
        raise ValueError('Данные не помещаются в формат упаковки: слишком много строк в день или слишком большой номер поезда.')
    kk = x.key.values
    newday = np.r_[True, np.diff(x.di.values) != 0]
    dk = np.diff(kk, prepend=0); dk[newday] = kk[newday]
    dtr = np.diff(u.train.values, prepend=0)
    raw = b''.join([_planes(cnt, 2), _planes(dk, 3), _planes(x.dl.values, 2), _planes(x.rel.values, 2), _planes(x.ca.values, 1), _planes(x.fc.values, 1),
                    _planes(dtr, 3), _planes(u.st.values, 2), _planes(u.plan.values, 2), _planes(u.kind.values, 1), _planes(u.co.values, 1), _planes(u.ty.values, 1)])
    blob = zlib.compress(raw, 9)
    meta = dict(version=version, n=n, days=nd, keys=nkey, y0=y0, first=d.min().strftime('%Y-%m-%d'), last=d.max().strftime('%Y-%m-%d'),
                roads=roads, comp=co.name.tolist(),
                causes=ca.name.tolist(), causeShort=[s if isinstance(s, str) else nm for s, nm in zip(ca.short_name, ca.name)],
                types=[s if isinstance(s, str) else nm for s, nm in zip(ty.short_name, ty.name)], tgroup=[int(g) for g in ty.type_group],
                st=[[r.name, road_idx[r.road], round(float(r.lat), 3) if isinstance(r.lat, str) else 0.0, round(float(r.lon), 3) if isinstance(r.lon, str) else 0.0]
                    for r in st.itertuples()],
                bytes=len(blob))
    return meta, blob


def get(force=False):
    """Возвращает (meta, blob) для текущей версии данных: из памяти, с диска или собирает заново."""
    with connect() as conn, conn.cursor() as cur:
        version, _ = data_version(cur)
    if not force and _mem.get('version') == version:
        return _mem['meta'], _mem['blob']
    with _lock:
        if not force and _mem.get('version') == version:
            return _mem['meta'], _mem['blob']
        mp, bp = CACHE / ('meta-v%d.json' % version), CACHE / ('pack-v%d.bin' % version)
        if not force and mp.exists() and bp.exists():
            meta, blob = json.loads(mp.read_text(encoding='utf-8')), bp.read_bytes()
        else:
            with connect() as conn, conn.cursor() as cur:
                meta, blob = build(cur)
            CACHE.mkdir(parents=True, exist_ok=True)
            bp.write_bytes(blob)
            mp.write_text(json.dumps(meta, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
            for old in CACHE.glob('*-v*.*'):   # старые версии больше не нужны
                if old.name not in (mp.name, bp.name):
                    old.unlink(missing_ok=True)
        _mem.update(version=meta['version'], meta=meta, blob=blob)
        return meta, blob
