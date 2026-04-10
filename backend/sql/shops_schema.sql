-- Schema for place_shops (Google Places cached shops)
CREATE TABLE IF NOT EXISTS place_shops (
  id BIGSERIAL PRIMARY KEY,
  place_id VARCHAR(200) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  address VARCHAR(500),
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  district VARCHAR(200),
  taluka VARCHAR(200),
  village VARCHAR(200),
  rating DOUBLE PRECISION,
  user_ratings_total INTEGER, 
  category VARCHAR(80),
  last_synced_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT now(),
  updated_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_place_shops_lat_lng ON place_shops (latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_place_shops_district ON place_shops (district);
CREATE INDEX IF NOT EXISTS idx_place_shops_taluka ON place_shops (taluka);
CREATE INDEX IF NOT EXISTS idx_place_shops_category ON place_shops (category);
