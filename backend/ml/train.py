"""Обучение двух моделей на CSV-архиве. Запуск: python train.py КАТАЛОГ_CSV НОВЫЙ_КАТАЛОГ."""
import argparse
import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.metrics import (average_precision_score, brier_score_loss, classification_report,
                             f1_score, roc_auc_score)
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, OrdinalEncoder
from threadpoolctl import threadpool_limits

TRIP = ['date', 'train_number']
RISK = ['train_number', 'company_code', 'train_type', 'month', 'weekday']
CAUSE = RISK + ['station_code', 'hour', 'fully_cancelled', 'station_cancelled']
CATEGORIES = ['company_code', 'train_type']
AFFECTED = ['Y', 'A', 'D', 'E', 'L']  # Station B means replacement bus, a distinct outcome.


def split(frame):
    # Доли считаем по рейсам. Все станции одного рейса и весь пограничный день
    # остаются в одной части выборки: 65% обучение, 15% настройка, 20% тест.
    dates = frame.drop_duplicates(TRIP).date.sort_values().to_numpy()
    first, last = dates[[int(.65 * len(dates)), int(.80 * len(dates))]]
    parts = [frame[frame.date < first], frame[frame.date.between(first, last, inclusive='left')],
             frame[frame.date >= last]]
    if any(part.empty for part in parts):
        raise ValueError('Для трёх временных выборок недостаточно разных дат')
    return parts


def periods(parts):
    return [dict(start=str(p.date.min().date()), end=str(p.date.max().date()), rows=len(p),
                 trips=len(p.drop_duplicates(TRIP))) for p in parts]


def load(source):
    columns = ['departure_date', 'train_number', 'station_code', 'train_type', 'company_code',
               'planned_departure', 'planned_arrival', 'fully_cancelled', 'station_cancelled', 'cause_code']
    d = pd.read_csv(source / 'train_events.csv', usecols=columns, dtype=str, keep_default_na=False)
    d['date'] = pd.to_datetime(d.pop('departure_date'), format='%d.%m.%Y')
    d['train_number'] = pd.to_numeric(d.train_number, errors='raise')
    if d.duplicated(TRIP + ['station_code']).any():
        raise ValueError('Повтор ключа станционного события')
    d['month'] = d.date.dt.month
    d['weekday'] = d.date.dt.dayofweek
    planned = d.planned_departure.where(d.planned_departure.ne(''), d.planned_arrival)
    d['hour'] = pd.to_datetime(planned, format='%d.%m.%Y %H:%M').dt.hour.fillna(-1)
    return d


def risk_model(trips, out):
    """Бустинг оценивает риск отмены по полям, доступным из расписания."""
    train, val, test = parts = split(trips)
    prep = ColumnTransformer([('category', OrdinalEncoder(handle_unknown='use_encoded_value',
                            unknown_value=np.nan), CATEGORIES)], remainder='passthrough')
    estimator = HistGradientBoostingClassifier(categorical_features=[0, 1], max_iter=120,
                    max_leaf_nodes=31, early_stopping=False, random_state=42)
    model = make_pipeline(prep, estimator)
    model.fit(train[RISK], train.cancelled)
    prior = float(train.cancelled.mean())
    groups = train.groupby('train_number').cancelled.agg(['sum', 'count'])
    history = (groups['sum'] + 20 * prior) / (groups['count'] + 20)

    def scores(p):
        return dict(average_precision=float(average_precision_score(test.cancelled, p)),
                    roc_auc=float(roc_auc_score(test.cancelled, p)),
                    brier=float(brier_score_loss(test.cancelled, p)))

    result = dict(periods=periods(parts), test_prevalence=float(test.cancelled.mean()),
                  model=scores(model.predict_proba(test[RISK])[:, 1]),
                  history=scores(test.train_number.map(history).fillna(prior)),
                  constant=scores(np.full(len(test), prior)))
    importance = permutation_importance(model, test[RISK], test.cancelled, scoring='average_precision',
                                       max_samples=min(20000, len(test)), n_repeats=4, random_state=42)
    result['importance_AP_drop'] = dict(zip(RISK, importance.importances_mean.tolist()))
    joblib.dump(model, out / 'risk.joblib', compress=3)
    return result


def choose_thresholds(truth, pred, score):
    """Подбираем порог для каждого кода на отдельной выборке до финального теста."""
    thresholds = {}
    for code in np.unique(pred):
        for threshold in np.arange(50, 100, 5) / 100:
            mask = (pred == code) & (score >= threshold)
            if mask.sum() >= 25 and (truth[mask] == code).mean() >= .80:
                thresholds[str(code)] = float(threshold)
                break
    return thresholds


def predict(model, frame, thresholds):
    probs = model.predict_proba(frame[CAUSE])
    pred = model.classes_[probs.argmax(axis=1)]
    score = probs.max(axis=1)
    accept = score >= np.array([thresholds.get(code, 2.) for code in pred])
    return pred, score, accept


def cause_model(events, out):
    """Случайный лес обучается на известных причинах и предлагает код для пропусков."""
    known = ~events.cause_code.isin(['', '999'])
    train, val, test = parts = split(events[known])
    cats = CATEGORIES + ['station_code', 'fully_cancelled', 'station_cancelled']
    prep = ColumnTransformer([('categories', OneHotEncoder(handle_unknown='ignore'), cats)],
                             remainder='passthrough')
    model = make_pipeline(prep, RandomForestClassifier(n_estimators=160, min_samples_leaf=4,
                                                       random_state=42, n_jobs=2))
    model.fit(train[CAUSE], train.cause_code)
    vp, vs, _ = predict(model, val, {})
    thresholds = choose_thresholds(val.cause_code.to_numpy(), vp, vs)
    pred, _, accept = predict(model, test, thresholds)
    truth = test.cause_code.to_numpy()
    majority = train.cause_code.mode().iloc[0]
    baseline = np.repeat(majority, len(test))
    labels = sorted(set(events.loc[known, 'cause_code']), key=int)
    result = dict(periods=periods(parts), thresholds=thresholds, accuracy=float((pred == truth).mean()),
                  baseline_code=majority, baseline_accuracy=float((baseline == truth).mean()),
                  macro_f1=float(f1_score(truth, pred, labels=labels, average='macro', zero_division=0)),
                  accepted=int(accept.sum()), correct=int((pred[accept] == truth[accept]).sum()),
                  by_class=classification_report(truth, pred, labels=labels, output_dict=True, zero_division=0),
                  accepted_by_class={c: {'n': int(((pred == c) & accept).sum()),
                                         'correct': int(((pred == c) & accept & (truth == c)).sum())}
                                     for c in thresholds})
    missing = events[events.cause_code.eq('')]
    mp, ms, ma = predict(model, missing, thresholds)
    rows = missing[TRIP + ['station_code']].copy()
    rows['suggested_cause_code'] = np.where(ma, mp, '')
    rows['model_score'] = ms.round(4)
    rows['status'] = np.where(ma, 'предположение', 'недостаточно данных')
    rows.to_csv(out / 'suggestions.csv.gz', index=False)
    result.update(missing=len(rows), suggestions=int(ma.sum()))
    joblib.dump(dict(model=model, thresholds=thresholds, features=CAUSE), out / 'cause.joblib', compress=3)
    return result


def run(source, out):
    out.mkdir(parents=True, exist_ok=False)
    d = load(source)
    # Mixed or unknown trip flags cannot establish a unique train-level outcome.
    consistent = d.groupby(TRIP).fully_cancelled.transform('nunique').eq(1)
    trips = d[consistent & d.fully_cancelled.isin(['Y', 'P', 'N'])].drop_duplicates(TRIP).copy()
    trips['cancelled'] = trips.fully_cancelled.ne('N')
    cancelled = d[d.fully_cancelled.isin(['Y', 'P'])].copy()
    eligible = cancelled.station_cancelled.isin(AFFECTED)
    events = cancelled[eligible].copy()
    events['known'] = ~events.cause_code.isin(['', '999'])
    events['year'] = events.date.dt.year
    for field in ['year', 'company_code', 'station_cancelled', 'station_code']:
        events.groupby(field).known.agg(['size', 'sum', 'mean']).to_csv(out / f'labels_by_{field}.csv')
    stations = pd.read_csv(source / 'stations.csv', dtype=str).set_index('station_code')
    for field in ['company_code', 'month']:
        trips.groupby(field).cancelled.agg(['size', 'sum', 'mean']).to_csv(out / f'risk_by_{field}.csv')
    # Road rates refer to observed trip-road pairs; full route is unavailable.
    roads = d[TRIP + ['station_code']].assign(road=d.station_code.map(stations.road))
    roads = roads.merge(trips[TRIP + ['cancelled']], on=TRIP).drop_duplicates(TRIP + ['road'])
    roads.groupby('road').cancelled.agg(['size', 'sum', 'mean']).to_csv(out / 'risk_by_road.csv')
    report = dict(source_rows=len(d), trips=len(trips), cancellations=len(cancelled), eligible=len(events),
                  known=int(events.known.sum()), automatic=int(events.cause_code.eq('999').sum()),
                  risk=risk_model(trips, out), cause=cause_model(events, out))
    (out / 'metrics.json').write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('csv_directory', type=Path)
    parser.add_argument('new_output_directory', type=Path)
    args = parser.parse_args()
    with threadpool_limits(limits=2):
        run(args.csv_directory, args.new_output_directory)
