"""Прогнозы по текущей версии данных PostgreSQL. Исходные причины остаются в БД."""
import json
import threading
from collections import Counter
from pathlib import Path

import numpy as np
import pandas as pd

from .cancellation_model import calendar, cause_features, probabilities
from .db import connect, data_version


MODEL = json.loads(Path(__file__).with_name('cancellation_weights.json').read_text(encoding='utf-8'))
_lock = threading.Lock()
_cached_version = None
_cached_result = None

EVENTS = """SELECT departure_date, train_number, station_code, fully_cancelled,
                   coalesce(station_cancelled, '') AS station_cancelled, coalesce(cause_code, '') AS cause_code,
                   train_type, planned_arrival IS NOT NULL AS has_arrival,
                   planned_departure IS NOT NULL AS has_departure,
                   extract(hour from coalesce(planned_departure, planned_arrival))::int AS hour
            FROM train_events WHERE fully_cancelled IN ('Y','P')
            ORDER BY departure_date DESC, train_number, station_code"""


def normalized(label):
    return ' '.join(label.casefold().split())


def estimate(frame, stations, causes):
    metrics = {'known': 0, 'correct': 0, 'accepted': 0, 'accepted_correct': 0, 'suggested': 0}
    result = {'rows': [], 'stations': stations, 'causes': causes, 'evaluation': metrics}
    if frame.empty:
        return result

    # Сопоставление по названию допускает новые коды у другого поставщика.
    names = [normalized(name) for name in causes.values()]
    counts = Counter(names)
    codes = {normalized(name): code for code, name in causes.items()
             if code != '999' and counts[normalized(name)] == 1}
    model = MODEL['cause']
    mapped = []
    for i, label in enumerate(model['labels']):
        options = {codes[name] for name in (normalized(label), normalized(model['aliases'][i])) if name in codes}
        mapped.append(options.pop() if len(options) == 1 else None)
    if not any(code != '999' for code in causes):
        # При первой загрузке могут отсутствовать все метки. Имена модели
        # нужны лишь для отображения и не записываются в справочник БД.
        mapped = [f'model:{i}' for i in range(len(mapped))]
        result['causes'] = {**causes, **dict(zip(mapped, model['labels']))}

    scores = probabilities(cause_features(frame, model.get('train_types', ())), model)
    best = scores.argmax(axis=1)
    risks = np.rint(100 * probabilities(calendar(frame), MODEL['risk'])[:, 1]).astype(int)

    for i, event in enumerate(frame.itertuples(index=False)):
        candidate = mapped[best[i]]
        threshold = model['thresholds'][best[i]]
        eligible = event.station_cancelled in ('Y', 'A', 'D', 'E', 'L')
        accepted = eligible and candidate is not None and threshold is not None and scores[i, best[i]] >= threshold
        fact = event.cause_code
        if eligible and fact and fact != '999':
            metrics['known'] += 1
            metrics['correct'] += int(candidate == fact)
            if accepted:
                metrics['accepted'] += 1
                metrics['accepted_correct'] += int(candidate == fact)
        guess = candidate if accepted and not fact else ''
        metrics['suggested'] += bool(guess)
        result['rows'].append([event.departure_date.isoformat(), int(event.train_number), event.station_code,
                               event.fully_cancelled, fact, guess, int(risks[i])])
    return result


def current():
    global _cached_result, _cached_version
    with _lock, connect() as conn, conn.cursor() as cur:
        cur.execute('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY')
        version, _ = data_version(cur)
        if _cached_version != version:
            stations = dict(cur.execute('SELECT code, name FROM stations').fetchall())
            causes = dict(cur.execute('SELECT code, name FROM causes').fetchall())
            cur.execute(EVENTS)
            frame = pd.DataFrame.from_records(cur.fetchall(), columns=[c.name for c in cur.description])
            result = estimate(frame, stations, causes)
            result['version'] = version
            _cached_result, _cached_version = result, version
        return _cached_result
