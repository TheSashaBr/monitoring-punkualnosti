-- Мониторинг пунктуальности: схема базы данных (PostgreSQL 16)
-- Справочники заполняются из CSV заказчика; события движения — основная таблица.

CREATE TABLE IF NOT EXISTS roads (
    id    SERIAL PRIMARY KEY,
    name  TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS stations (
    code     TEXT PRIMARY KEY,
    pos      SERIAL UNIQUE,                 -- порядок появления: стабильные номера для фронта
    name     TEXT NOT NULL,
    road_id  INT  NOT NULL REFERENCES roads(id),
    lat      DOUBLE PRECISION,
    lon      DOUBLE PRECISION
);

CREATE TABLE IF NOT EXISTS carriers (
    code  TEXT PRIMARY KEY,
    name  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS causes (
    code        TEXT PRIMARY KEY,           -- коды заказчика: 1–7, 81–85, 91–94, 999
    pos         SERIAL UNIQUE,              -- порядок появления
    name        TEXT NOT NULL,
    short_name  TEXT                        -- короткое название для интерфейса
);

CREATE TABLE IF NOT EXISTS train_types (
    code        TEXT PRIMARY KEY,
    pos         SERIAL UNIQUE,
    name        TEXT NOT NULL,
    short_name  TEXT,
    type_group  SMALLINT NOT NULL DEFAULT 2 CHECK (type_group IN (0, 1, 2))  -- 0 пассажирские, 1 грузовые, 2 прочие
);

CREATE TABLE IF NOT EXISTS cancellation_codes (
    level        TEXT NOT NULL,
    code         TEXT NOT NULL,
    description  TEXT NOT NULL,
    PRIMARY KEY (level, code)
);

-- журнал загрузок: каждый файл — одна запись
CREATE TABLE IF NOT EXISTS import_batches (
    id             SERIAL PRIMARY KEY,
    file_name      TEXT NOT NULL,
    kind           TEXT,                     -- events, stations, carriers, causes, train_types, cancellation_codes
    source         TEXT NOT NULL,            -- inbox, api, cli
    status         TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'ok', 'failed')),
    started_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    finished_at    TIMESTAMPTZ,
    rows_total     INT DEFAULT 0,
    rows_inserted  INT DEFAULT 0,
    rows_updated   INT DEFAULT 0,
    rows_unchanged INT DEFAULT 0,
    rows_rejected  INT DEFAULT 0,
    message        TEXT
);

-- события движения: проход поезда через станцию
CREATE TABLE IF NOT EXISTS train_events (
    departure_date     DATE     NOT NULL,
    train_number       INT      NOT NULL,
    station_code       TEXT     NOT NULL REFERENCES stations(code),
    route_sequence     INT,
    train_type         TEXT     NOT NULL,     -- как в источнике, например 'Pt, S'
    type_code          TEXT     NOT NULL REFERENCES train_types(code),  -- первый код из train_type
    planned_arrival    TIMESTAMP,
    planned_departure  TIMESTAMP,
    actual_arrival     TIMESTAMP,
    actual_departure   TIMESTAMP,
    fully_cancelled    CHAR(1),
    station_cancelled  CHAR(1),
    company_code       TEXT     NOT NULL REFERENCES carriers(code),
    cause_code         TEXT     REFERENCES causes(code),
    delay_relative_min INT,
    batch_id           INT      REFERENCES import_batches(id),
    PRIMARY KEY (departure_date, train_number, station_code)
);
CREATE INDEX IF NOT EXISTS train_events_date ON train_events (departure_date);

-- строки, которые загрузчик отклонил (первые 1000 на файл)
CREATE TABLE IF NOT EXISTS rejected_rows (
    batch_id  INT  NOT NULL REFERENCES import_batches(id) ON DELETE CASCADE,
    line_no   INT  NOT NULL,
    reason    TEXT NOT NULL,
    raw       JSONB
);

-- версия данных: меняется после каждой успешной загрузки, по ней фронт понимает, что пора обновиться
CREATE TABLE IF NOT EXISTS data_version (
    id          SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    version     INT NOT NULL DEFAULT 0,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO data_version (id, version) VALUES (1, 0) ON CONFLICT DO NOTHING;

-- удобное представление для аналитиков: опоздание и признаки уже посчитаны
CREATE OR REPLACE VIEW v_events AS
SELECT e.*,
       s.name AS station_name, r.name AS road,
       c.name AS company_name, cs.name AS cause_name,
       COALESCE(e.planned_arrival, e.planned_departure) AS planned_time,
       CASE WHEN e.planned_arrival IS NOT NULL
            THEN EXTRACT(EPOCH FROM e.actual_arrival - e.planned_arrival) / 60
            ELSE EXTRACT(EPOCH FROM e.actual_departure - e.planned_departure) / 60 END::INT AS delay_min,
       (e.fully_cancelled IN ('Y', 'P')) AS is_cancelled,
       (e.cause_code IS NULL AND e.fully_cancelled = 'N') AS is_on_time
FROM train_events e
JOIN stations s ON s.code = e.station_code
JOIN roads r ON r.id = s.road_id
JOIN carriers c ON c.code = e.company_code
LEFT JOIN causes cs ON cs.code = e.cause_code;
