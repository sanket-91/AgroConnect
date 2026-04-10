-- schema_locations.sql (MySQL 8+)

CREATE TABLE IF NOT EXISTS states (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    CONSTRAINT uk_states_name UNIQUE (name)
);

CREATE TABLE IF NOT EXISTS districts (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    state_id BIGINT NOT NULL,
    CONSTRAINT uk_districts_name_state UNIQUE (name, state_id),
    CONSTRAINT fk_districts_state FOREIGN KEY (state_id) REFERENCES states(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS talukas (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    district_id BIGINT NOT NULL,
    CONSTRAINT uk_talukas_name_district UNIQUE (name, district_id),
    CONSTRAINT fk_talukas_district FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS villages (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    taluka_id BIGINT NOT NULL,
    CONSTRAINT uk_villages_name_taluka UNIQUE (name, taluka_id),
    CONSTRAINT fk_villages_taluka FOREIGN KEY (taluka_id) REFERENCES talukas(id) ON DELETE CASCADE
);

CREATE INDEX idx_states_name ON states(name);
CREATE INDEX idx_districts_state_id ON districts(state_id);
CREATE INDEX idx_districts_name ON districts(name);
CREATE INDEX idx_districts_state_name ON districts(state_id, name);
CREATE INDEX idx_talukas_district_id ON talukas(district_id);
CREATE INDEX idx_talukas_name ON talukas(name);
CREATE INDEX idx_talukas_district_name ON talukas(district_id, name);
CREATE INDEX idx_villages_taluka_id ON villages(taluka_id);
CREATE INDEX idx_villages_name ON villages(name);
CREATE INDEX idx_villages_taluka_name ON villages(taluka_id, name);

-- Ensure shops structure supports validated hierarchy and production filtering
CREATE TABLE IF NOT EXISTS shops (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  owner_id BIGINT NOT NULL,
  name VARCHAR(255) NOT NULL,
  description VARCHAR(500),
  address VARCHAR(500),
  location VARCHAR(500) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  email VARCHAR(255),
  district VARCHAR(120) NOT NULL,
  taluka VARCHAR(120),
  village VARCHAR(120),
  latitude DOUBLE,
  longitude DOUBLE,
  category VARCHAR(120),
  rating DOUBLE NOT NULL DEFAULT 0,
  review_count INT DEFAULT 0,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT NULL,
  CONSTRAINT chk_shops_latitude CHECK (latitude IS NULL OR (latitude >= -90 AND latitude <= 90)),
  CONSTRAINT chk_shops_longitude CHECK (longitude IS NULL OR (longitude >= -180 AND longitude <= 180))
);

SET @fk_exists := (
    SELECT COUNT(*)
    FROM information_schema.TABLE_CONSTRAINTS
    WHERE CONSTRAINT_SCHEMA = DATABASE()
      AND TABLE_NAME = 'shops'
      AND CONSTRAINT_NAME = 'fk_shops_owner'
      AND CONSTRAINT_TYPE = 'FOREIGN KEY'
);
SET @fk_sql := IF(@fk_exists = 0,
    'ALTER TABLE shops ADD CONSTRAINT fk_shops_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE',
    'SELECT 1');
PREPARE stmt FROM @fk_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

CREATE INDEX idx_shops_owner_id ON shops(owner_id);
CREATE INDEX idx_shops_district ON shops(district);
CREATE INDEX idx_shops_taluka ON shops(taluka);
CREATE INDEX idx_shops_village ON shops(village);
CREATE INDEX idx_shops_lat_lng ON shops(latitude, longitude);
CREATE INDEX idx_shops_rating ON shops(rating);
