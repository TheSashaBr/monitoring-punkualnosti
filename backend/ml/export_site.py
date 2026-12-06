"""Export an archival snapshot for the cancellation tab after training."""
import argparse
import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from threadpoolctl import threadpool_limits

from train import AFFECTED, RISK, TRIP, load


def export(source, run, target):
    report = json.loads((run / 'metrics.json').read_text())
    events = load(source)
    rows = events.loc[events.fully_cancelled.isin(['Y', 'P']) &
                      events.station_cancelled.isin(AFFECTED)].copy()
    keys = TRIP + ['station_code']
    predictions = pd.read_csv(run / 'suggestions.csv.gz', parse_dates=['date'],
                              dtype={'suggested_cause_code': str, 'station_code': str}, keep_default_na=False)
    rows = rows.merge(predictions[keys + ['suggested_cause_code']], how='left', on=keys,
                      validate='one_to_one', indicator=True)
    if (len(rows) != report['eligible'] or len(predictions) != report['cause']['missing'] or
            not rows['_merge'].eq('both').equals(rows.cause_code.eq(''))):
        raise ValueError('Выгрузка прогнозов и исходный архив не совпадают')
    risk = joblib.load(run / 'risk.joblib')
    trips = events.drop_duplicates(TRIP)
    trips = trips.loc[trips.fully_cancelled.isin(['Y', 'P']), TRIP + RISK[1:]].copy()
    trips['risk'] = np.round(risk.predict_proba(trips[RISK])[:, 1] * 100).astype(int)
    rows = rows.merge(trips[TRIP + ['risk']], on=TRIP, validate='many_to_one')
    rows['date'] = rows.date.dt.strftime('%Y-%m-%d')
    rows = rows.sort_values(keys, ascending=[False, True, True]).fillna({'suggested_cause_code': ''})
    stations = pd.read_csv(source / 'stations.csv', dtype=str).set_index('station_code').station_name
    causes = pd.read_csv(source / 'cause_codes.csv', dtype=str).set_index('cause_code').cause_description_ru
    cols = keys + ['fully_cancelled', 'cause_code', 'suggested_cause_code', 'risk']
    obj = dict(rows=rows[cols].values.tolist(), stations=stations.to_dict(), causes=causes.to_dict(),
               validation=report['cause'], risk=report['risk'])
    target.write_text(json.dumps(obj, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ['source', 'run', 'target']:
        parser.add_argument(name, type=Path)
    args = parser.parse_args()
    with threadpool_limits(limits=2):
        export(args.source, args.run, args.target)
