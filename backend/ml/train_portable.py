"""Обучение переносимой модели: python backend/ml/train_portable.py каталог_CSV модель.json"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.cancellation_model import calendar, cause_features


def fit(x, y):
    model = LogisticRegression(max_iter=500).fit(x, y)
    return model, {'weights': model.coef_.round(10).tolist(), 'bias': model.intercept_.round(10).tolist()}


def train(source, target):
    cols = ['departure_date', 'train_number', 'planned_arrival', 'planned_departure',
            'fully_cancelled', 'station_cancelled', 'cause_code', 'train_type']
    frame = pd.read_csv(source / 'train_events.csv', usecols=cols, dtype=str, keep_default_na=False)
    frame['departure_date'] = pd.to_datetime(frame.departure_date, dayfirst=True, format='mixed')
    frame['has_departure'] = frame.planned_departure.ne('')
    frame['has_arrival'] = frame.planned_arrival.ne('')
    planned = frame.planned_departure.where(frame.planned_departure.ne(''), frame.planned_arrival)
    frame['hour'] = pd.to_datetime(planned, dayfirst=True, format='mixed').dt.hour
    dates = np.sort(frame.departure_date.unique())
    train_end, validation_end = dates[[int(len(dates) * .65), int(len(dates) * .80)]]
    trip_key = ['departure_date', 'train_number']
    consistent = frame.groupby(trip_key).fully_cancelled.transform('nunique').eq(1)
    trips = frame[consistent & frame.departure_date.lt(train_end) &
                  frame.fully_cancelled.isin(['Y','P','N'])].drop_duplicates(trip_key)
    _, risk = fit(calendar(trips), trips.fully_cancelled.ne('N'))
    known = frame[frame.fully_cancelled.isin(['Y','P']) & frame.station_cancelled.isin(list('YADEL')) &
                  ~frame.cause_code.isin(['','999'])]
    early = known[known.departure_date.lt(train_end)]
    counts = early.train_type.value_counts()
    train_types = sorted(t for t, count in counts.items() if t and count >= 25)
    model, cause = fit(cause_features(early, train_types), early.cause_code)
    cause['train_types'] = train_types
    labels = pd.read_csv(source / 'cause_codes.csv', dtype=str).set_index('cause_code').cause_description_ru
    cause['labels'] = [str(labels.loc[code]) for code in model.classes_]
    aliases_path = Path(__file__).resolve().parents[1] / 'app/names.json'
    aliases = json.loads(aliases_path.read_text())['cause_short'] if aliases_path.exists() else {}
    cause['aliases'] = [aliases.get(code, '') for code in model.classes_]
    val = known[known.departure_date.between(train_end, validation_end, inclusive='left')]
    scores = model.predict_proba(cause_features(val, train_types))
    pred = scores.argmax(axis=1)
    thresholds = []
    for i, code in enumerate(model.classes_):
        threshold = None
        for t in np.arange(.40, 1, .05):
            selected = (pred == i) & (scores[:, i] >= t)
            if selected.sum() >= 25 and val.cause_code[selected].eq(code).mean() >= .80:
                threshold = round(float(t), 2)
                break
        thresholds.append(threshold)
    cause['thresholds'] = thresholds
    test = known[known.departure_date.ge(validation_end)]
    scores = model.predict_proba(cause_features(test, train_types))
    pred = scores.argmax(axis=1)
    accepted = scores.max(axis=1) >= np.array([thresholds[i] if thresholds[i] is not None else 2 for i in pred])
    correct = model.classes_[pred] == test.cause_code.to_numpy()
    print('Проверка на последних датах: всего', len(test), 'верных', int(correct.sum()),
          'прошли порог', int(accepted.sum()), 'из них верных', int((accepted & correct).sum()))
    target.write_text(json.dumps({'format': 1, 'risk': risk, 'cause': cause}, ensure_ascii=False), encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('target', type=Path)
    args = parser.parse_args()
    train(args.source, args.target)
