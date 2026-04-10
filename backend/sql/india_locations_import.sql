-- All-India location import (PostgreSQL)
-- Source expected from official administrative dataset (CSV format).
-- Example columns in CSV: district_name,taluka_name,village_name
-- Place the CSV at: backend/sql/data/india_admin_locations.csv

BEGIN;

CREATE TABLE IF NOT EXISTS districts (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    CONSTRAINT uk_districts_name UNIQUE (name)
);

CREATE TABLE IF NOT EXISTS talukas (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    district_id BIGINT NOT NULL,
    CONSTRAINT fk_talukas_district
        FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE CASCADE,
    CONSTRAINT uk_talukas_name_district UNIQUE (name, district_id)
);

CREATE TABLE IF NOT EXISTS villages (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    taluka_id BIGINT NOT NULL,
    CONSTRAINT fk_villages_taluka
        FOREIGN KEY (taluka_id) REFERENCES talukas(id) ON DELETE CASCADE,
    CONSTRAINT uk_villages_name_taluka UNIQUE (name, taluka_id)
);

CREATE INDEX IF NOT EXISTS idx_districts_name ON districts(name);
CREATE INDEX IF NOT EXISTS idx_talukas_district_name ON talukas(district_id, name);
CREATE INDEX IF NOT EXISTS idx_villages_taluka_name ON villages(taluka_id, name);

CREATE TEMP TABLE stg_india_locations (
    district_name VARCHAR(200),
    taluka_name VARCHAR(200),
    village_name VARCHAR(200)
);

COPY stg_india_locations(district_name, taluka_name, village_name)
FROM 'backend/sql/data/india_admin_locations.csv'
WITH (FORMAT csv, HEADER true);

INSERT INTO districts(name)
SELECT DISTINCT trim(district_name)
FROM stg_india_locations
WHERE trim(coalesce(district_name, '')) <> ''
ON CONFLICT (name) DO NOTHING;

INSERT INTO talukas(name, district_id)
SELECT DISTINCT trim(s.taluka_name), d.id
FROM stg_india_locations s
JOIN districts d
  ON lower(d.name) = lower(trim(s.district_name))
WHERE trim(coalesce(s.taluka_name, '')) <> ''
ON CONFLICT (name, district_id) DO NOTHING;

INSERT INTO villages(name, taluka_id)
SELECT DISTINCT trim(s.village_name), t.id
FROM stg_india_locations s
JOIN districts d
  ON lower(d.name) = lower(trim(s.district_name))
JOIN talukas t
  ON t.district_id = d.id
 AND lower(t.name) = lower(trim(s.taluka_name))
WHERE trim(coalesce(s.village_name, '')) <> ''
ON CONFLICT (name, taluka_id) DO NOTHING;

COMMIT;
