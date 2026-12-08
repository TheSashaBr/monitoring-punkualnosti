"""Признаки переносимых моделей. Порядок признаков одинаков при обучении и применении."""
import numpy as np
import pandas as pd


def calendar(frame):
    date = pd.to_datetime(frame['departure_date'])
    month = 2 * np.pi * (date.dt.month.to_numpy() - 1) / 12
    weekday = 2 * np.pi * date.dt.dayofweek.to_numpy() / 7
    return np.column_stack((np.sin(month), np.cos(month), np.sin(weekday), np.cos(weekday)))


def cause_features(frame, train_types=()):
    hour = frame['hour'].fillna(-1).to_numpy(dtype=float)
    angle = 2 * np.pi * hour / 24
    base = np.column_stack((calendar(frame), np.where(hour >= 0, np.sin(angle), 0),
                            np.where(hour >= 0, np.cos(angle), 0), hour < 0,
                            frame['fully_cancelled'].eq('P'),
                            *(frame['station_cancelled'].eq(flag) for flag in 'YADEL')))
    if not train_types:
        return base
    types = frame.get('train_type', pd.Series('', index=frame.index))
    arrival = frame.get('has_arrival', pd.Series(False, index=frame.index))
    departure = frame.get('has_departure', pd.Series(False, index=frame.index))
    partial = frame['fully_cancelled'].eq('P')
    return np.column_stack((base, arrival, departure, *(types.eq(t) for t in train_types),
                            *(partial & types.eq(t) for t in train_types)))


def probabilities(features, model):
    logits = features @ np.asarray(model['weights']).T + np.asarray(model['bias'])
    if logits.shape[1] == 1:
        p = 1 / (1 + np.exp(-np.clip(logits[:, 0], -700, 700)))
        return np.column_stack((1 - p, p))
    exp = np.exp(logits - logits.max(axis=1, keepdims=True))
    return exp / exp.sum(axis=1, keepdims=True)
