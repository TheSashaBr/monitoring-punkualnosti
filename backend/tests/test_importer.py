from app import importer, packer
from app.db import data_version
from conftest import write

STATIONS = """
station_code,station_name,road,geo_lat,geo_lon
AAA,Альфа,Московская,55.75,37.62
BBB,Бета,Московская,55.91,37.73
CCC,Гамма,Октябрьская,59.93,30.36
"""
COMPANIES = """
company_code,company_name
C1,АО «Первый»
C2,АО «Второй»
"""
CAUSES = """
cause_code,cause_description_ru
1,Неисправность пути / инфраструктуры
2,Плановые работы
"""
TYPES = """
type_code,type_name_ru
Pt,Пригородный поезд
"""

def events(rows):
    head = ('departure_date,train_number,station_code,route_sequence,train_type,planned_arrival,'
            'planned_departure,actual_arrival,actual_departure,fully_cancelled,station_cancelled,'
            'company_code,cause_code,delay_relative_min')
    return head + '\n' + '\n'.join(rows)

ROWS = [
    '01.02.2024,101,AAA,1,Pt,,01.02.2024 08:00,,01.02.2024 08:00,N,N,C1,,',
    '01.02.2024,101,BBB,2,Pt,01.02.2024 08:30,01.02.2024 08:31,01.02.2024 08:37,01.02.2024 08:38,N,N,C1,1,7',
    '01.02.2024,202,CCC,1,Pt,01.02.2024 09:00,01.02.2024 09:01,,,Y,N,C2,,',
    '02.02.2024,101,AAA,1,Pt,,02.02.2024 08:00,,02.02.2024 08:04,N,N,C1,,',
]


def count(connect, sql):
    with connect() as c, c.cursor() as cur:
        cur.execute(sql)
        return cur.fetchone()[0]


def test_full_cycle(db, tmp_path):
    files = [write(tmp_path, 'ev.csv', events(ROWS)), write(tmp_path, 'st.csv', STATIONS),
             write(tmp_path, 'co.csv', COMPANIES), write(tmp_path, 'ca.csv', CAUSES), write(tmp_path, 'ty.csv', TYPES)]
    res = importer.import_many(files)
    assert [r['kind'] for r in res][-1] == 'events', 'справочники грузятся раньше событий'
    assert all(r['status'] == 'ok' for r in res), res
    assert res[-1]['inserted'] == 4
    assert count(db, 'SELECT count(*) FROM train_events') == 4
    # правила расчёта во view
    assert count(db, "SELECT delay_min FROM v_events WHERE train_number='101' AND station_code='BBB'") == 7
    assert count(db, 'SELECT count(*) FROM v_events WHERE is_cancelled') == 1
    assert count(db, 'SELECT count(*) FROM v_events WHERE is_on_time') == 2   # без причины и не отменены: 101/AAA в оба дня

    # тот же файл ещё раз — ничего не меняется, версия не растёт
    with db() as c, c.cursor() as cur:
        v0 = data_version(cur)
    again = importer.import_file(files[0])
    assert (again['inserted'], again['updated'], again['unchanged']) == (0, 0, 4)
    with db() as c, c.cursor() as cur:
        assert data_version(cur) == v0

    # изменённая строка обновляется, версия растёт
    changed = ROWS[:3] + [ROWS[3].replace(',N,N,C1,,', ',N,N,C1,2,')]
    upd = importer.import_file(write(tmp_path, 'ev2.csv', events(changed)))
    assert (upd['inserted'], upd['updated'], upd['unchanged']) == (0, 1, 3)
    with db() as c, c.cursor() as cur:
        assert data_version(cur) > v0


def test_pack_roundtrip(db, tmp_path):
    meta, blob = packer.get(force=True)
    assert meta['n'] == count(db, 'SELECT count(*) FROM train_events')
    assert meta['bytes'] == len(blob)
    assert meta['last'] >= meta['first']


def test_rejects_too_many_bad_rows(db, tmp_path):
    bad = [r.replace(',AAA,', ',NOPE,') for r in ROWS]
    before = count(db, 'SELECT count(*) FROM train_events')
    r = importer.import_file(write(tmp_path, 'bad.csv', events(bad)))
    assert r['status'] == 'failed' and 'неизвестная станция' in r['message']
    assert count(db, 'SELECT count(*) FROM train_events') == before, 'плохой файл не должен ничего записать'
    assert count(db, 'SELECT count(*) FROM rejected_rows WHERE batch_id=%d' % r['batch']) > 0


def test_unknown_columns(db, tmp_path):
    r = importer.import_file(write(tmp_path, 'x.csv', 'foo,bar\n1,2'))
    assert r['status'] == 'failed' and 'foo, bar' in r['message']


def test_cp1251_and_semicolon(db, tmp_path):
    p = tmp_path / 'st1251.csv'
    p.write_bytes(STATIONS.strip().replace(',', ';').replace('Бета', 'Бета-2').encode('cp1251'))
    r = importer.import_file(p)
    assert r['status'] == 'ok' and r['updated'] == 1
    assert count(db, "SELECT name FROM stations WHERE code='BBB'") == 'Бета-2'
