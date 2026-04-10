-- AgroSeva Connect: Real Location-Based Shops Schema
-- This table stores shops from Google Places API integrations
-- Used for location-based discovery of agriculture-related shops

-- Create place_shops table
CREATE TABLE IF NOT EXISTS place_shops (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    place_id VARCHAR(200) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    address VARCHAR(500),
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    district VARCHAR(100),
    taluka VARCHAR(100),
    village VARCHAR(100),
    rating DOUBLE PRECISION,
    user_ratings_total INTEGER,
    category VARCHAR(80),
    last_synced_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);

-- Create indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_place_shops_place_id ON place_shops(place_id);
CREATE INDEX IF NOT EXISTS idx_place_shops_lat_lng ON place_shops(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_place_shops_district ON place_shops(district);
CREATE INDEX IF NOT EXISTS idx_place_shops_taluka ON place_shops(taluka);
CREATE INDEX IF NOT EXISTS idx_place_shops_village ON place_shops(village);
CREATE INDEX IF NOT EXISTS idx_place_shops_category ON place_shops(category);
CREATE INDEX IF NOT EXISTS idx_place_shops_synced ON place_shops(last_synced_at);
CREATE INDEX IF NOT EXISTS idx_place_shops_rating ON place_shops(rating);

-- Sample data: Premium Agro Shops in Maharashtra
INSERT INTO place_shops (
    place_id, name, address, latitude, longitude, 
    district, taluka, village, rating, user_ratings_total, 
    category, last_synced_at
) VALUES
    ('ChIJ1234567890ABCDEFGHIJKLMNOP', 'Krushi Seva Kendra - Pune', 'Pune Central, Maharashtra', 18.5204, 73.8567, 'Pune', 'Haveli', 'Pune City', 4.5, 127, 'fertilizer_store', CURRENT_TIMESTAMP),
    ('ChIJ0987654321ZYXWVUTSRQPONMLK', 'Green Leaf Agriculture Store', 'Farm Road, Satara', 17.6831, 73.9197, 'Satara', 'Satara', 'Satara City', 4.3, 89, 'garden_center', CURRENT_TIMESTAMP),
    ('ChIJabcdefghijklmnopqrstuvwxyz', 'Agri Plus Fertilizer Hub', 'Market Area, Nashik', 19.9975, 73.7898, 'Nashik', 'Nashik', 'Nashik City', 4.7, 156, 'fertilizer_store', CURRENT_TIMESTAMP),
    ('ChIJzyxwvutsrqponmlkjihgfedcba', 'Farm Equipment Center', 'Near Railway Station, Aurangabad', 19.8762, 75.3433, 'Aurangabad', 'Aurangabad', 'Aurangabad City', 4.4, 98, 'agricultural_supplier', CURRENT_TIMESTAMP),
    ('ChIJMNOPQRSTUVWXYZabcdefghijkl', 'Seeds & Soil Solutions', 'Airport Road, Nagpur', 21.1207, 79.0882, 'Nagpur', 'Nagpur', 'Nagpur City', 4.6, 143, 'hardware_store', CURRENT_TIMESTAMP);

-- Verify data
SELECT 
    id, name, district, taluka, 
    ROUND(latitude::NUMERIC, 4) as lat, 
    ROUND(longitude::NUMERIC, 4) as lng,
    rating, user_ratings_total as ratings_count
FROM place_shops
ORDER BY district, rating DESC
LIMIT 10;
