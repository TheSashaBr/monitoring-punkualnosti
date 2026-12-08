from datetime import date
import unittest

import pandas as pd

from app.cancellations import estimate


class PredictionsTest(unittest.TestCase):
    def setUp(self):
        self.event = dict(departure_date=date(2027, 3, 7), train_number=98765, station_code='NEW',
                          fully_cancelled='P', station_cancelled='L', cause_code='', hour=8,
                          train_type='Pt', has_arrival=False, has_departure=True)
        self.catalog = {'NEW-CODE': 'Плановые работы'}

    def predict(self, causes=None, **changes):
        frame = pd.DataFrame([{**self.event, **changes}])
        return estimate(frame, {'NEW': 'Тест'}, self.catalog if causes is None else causes)

    def test_new_ids_and_missing_cause(self):
        result = self.predict()
        self.assertEqual(result['rows'][0][1:6], [98765, 'NEW', 'P', '', 'NEW-CODE'])
        self.assertEqual(result['evaluation']['suggested'], 1)

    def test_known_cause_is_preserved_and_counted(self):
        result = self.predict(cause_code='NEW-CODE')
        self.assertEqual(result['rows'][0][4:6], ['NEW-CODE', ''])
        self.assertEqual(result['evaluation']['correct'], 1)

    def test_abstain_or_use_model_taxonomy(self):
        self.assertEqual(self.predict({'Q': 'Другая причина'})['rows'][0][5], '')
        self.assertEqual(self.predict(station_cancelled='')['rows'][0][5], '')
        self.assertEqual(self.predict(cause_code='999')['rows'][0][5], '')
        result = self.predict({})
        self.assertIn(result['rows'][0][5], result['causes'])

    def test_unknown_train_type(self):
        result = self.predict(train_type='NEW-TYPE')
        self.assertEqual(len(result['rows']), 1)
        self.assertEqual(result['evaluation']['suggested'], 0)

    def test_empty_base_and_missing_time(self):
        self.assertEqual(estimate(pd.DataFrame(), {}, {})['rows'], [])
        self.assertEqual(len(self.predict(hour=None)['rows']), 1)
