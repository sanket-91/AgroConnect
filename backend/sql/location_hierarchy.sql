-- AgroSeva Connect: Location hierarchy schema (All India ready)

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
CREATE INDEX IF NOT EXISTS idx_talukas_district_id ON talukas(district_id);
CREATE INDEX IF NOT EXISTS idx_talukas_name ON talukas(name);
CREATE INDEX IF NOT EXISTS idx_talukas_district_name ON talukas(district_id, name);
CREATE INDEX IF NOT EXISTS idx_villages_taluka_id ON villages(taluka_id);
CREATE INDEX IF NOT EXISTS idx_villages_name ON villages(name);
CREATE INDEX IF NOT EXISTS idx_villages_taluka_name ON villages(taluka_id, name);
