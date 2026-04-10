-- Runtime stabilization SQL (idempotent)

INSERT INTO districts (name)
VALUES
  ('Ahmednagar'), ('Anantapur'), ('Aizawl'), ('Bengaluru Urban'), ('Bhopal'),
  ('Chandigarh'), ('Chennai'), ('Coimbatore'), ('Dehradun'), ('Dimapur'),
  ('Ernakulam'), ('Gurugram'), ('Hyderabad'), ('Imphal West'), ('Jaipur'),
  ('Jammu'), ('Kamrup Metro'), ('Khordha'), ('Kolkata'), ('Kozhikode'),
  ('Leh'), ('Lucknow'), ('Ludhiana'), ('North Goa'), ('Papum Pare'),
  ('Patna'), ('Port Blair'), ('Puducherry'), ('Pune'), ('Raipur'),
  ('Ranchi'), ('Shimla'), ('Srinagar'), ('Surat'), ('Thiruvananthapuram'),
  ('Udaipur'), ('Vadodara'), ('Varanasi'), ('Vijayawada'), ('West Tripura')
ON CONFLICT (name) DO NOTHING;

INSERT INTO talukas (name, district_id)
SELECT CONCAT(d.name, ' Sadar'), d.id
FROM districts d
WHERE NOT EXISTS (
  SELECT 1 FROM talukas t
  WHERE t.district_id = d.id
    AND LOWER(t.name) = LOWER(CONCAT(d.name, ' Sadar'))
);

INSERT INTO talukas (name, district_id)
SELECT CONCAT(d.name, ' Rural'), d.id
FROM districts d
WHERE NOT EXISTS (
  SELECT 1 FROM talukas t
  WHERE t.district_id = d.id
    AND LOWER(t.name) = LOWER(CONCAT(d.name, ' Rural'))
);

INSERT INTO villages (name, taluka_id)
SELECT CONCAT(t.name, ' Village A'), t.id
FROM talukas t
WHERE NOT EXISTS (
  SELECT 1 FROM villages v
  WHERE v.taluka_id = t.id
    AND LOWER(v.name) = LOWER(CONCAT(t.name, ' Village A'))
);

INSERT INTO villages (name, taluka_id)
SELECT CONCAT(t.name, ' Village B'), t.id
FROM talukas t
WHERE NOT EXISTS (
  SELECT 1 FROM villages v
  WHERE v.taluka_id = t.id
    AND LOWER(v.name) = LOWER(CONCAT(t.name, ' Village B'))
);

INSERT INTO users (name, email, password, phone, district, taluka, village, role, verified, active, created_at, updated_at)
VALUES
  ('Pune Agro Center Owner', 'demo.shop.pune@agroseva.com', '$2a$10$aMzXvBVJfhez0dZnXJSWWeSh8LsnhX0oYVCzzorroCrYWUHhgeMR2', '9000002001', 'Pune', 'Pune Sadar', 'Pune Sadar Village A', 'SHOPKEEPER', TRUE, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Nashik Seed Hub Owner', 'demo.shop.nashik@agroseva.com', '$2a$10$aMzXvBVJfhez0dZnXJSWWeSh8LsnhX0oYVCzzorroCrYWUHhgeMR2', '9000002002', 'Nashik', 'Nashik Sadar', 'Nashik Sadar Village A', 'SHOPKEEPER', TRUE, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('Ahmednagar Krishi Owner', 'demo.shop.ahmednagar@agroseva.com', '$2a$10$aMzXvBVJfhez0dZnXJSWWeSh8LsnhX0oYVCzzorroCrYWUHhgeMR2', '9000002003', 'Ahmednagar', 'Ahmednagar Sadar', 'Ahmednagar Sadar Village A', 'SHOPKEEPER', TRUE, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (email) DO NOTHING;

INSERT INTO shops (
  owner_id, name, description, address, location, phone, email,
  district, taluka, village, latitude, longitude, category,
  rating, review_count, verified, active, created_at, updated_at
)
SELECT
  u.id,
  seed.shop_name,
  seed.description,
  seed.address,
  seed.address,
  seed.phone,
  u.email,
  seed.district,
  seed.taluka,
  seed.village,
  seed.latitude,
  seed.longitude,
  seed.category,
  seed.rating,
  seed.review_count,
  TRUE,
  TRUE,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM (
  VALUES
    ('demo.shop.pune@agroseva.com', 'Pune Agro Inputs', 'Seeds, fertilizers and crop advisory', 'Market Yard, Pune', 'Pune', 'Pune Sadar', 'Pune Sadar Village A', 18.5204, 73.8567, 'Input Store', 4.6, 125, '9000003001'),
    ('demo.shop.nashik@agroseva.com', 'Nashik Farmer Support', 'Pesticides and irrigation accessories', 'CBS Road, Nashik', 'Nashik', 'Nashik Sadar', 'Nashik Sadar Village A', 19.9975, 73.7898, 'Agri Services', 4.4, 98, '9000003002'),
    ('demo.shop.ahmednagar@agroseva.com', 'Ahmednagar Krishi Seva', 'Farm tools and nutrient solutions', 'Station Road, Ahmednagar', 'Ahmednagar', 'Ahmednagar Sadar', 'Ahmednagar Sadar Village A', 19.0952, 74.7496, 'Input Store', 4.5, 112, '9000003003')
) AS seed(owner_email, shop_name, description, address, district, taluka, village, latitude, longitude, category, rating, review_count, phone)
JOIN users u ON LOWER(u.email) = LOWER(seed.owner_email)
WHERE (SELECT COUNT(*) FROM shops) = 0;

UPDATE shops SET latitude = NULL WHERE latitude IS NOT NULL AND (latitude < -90 OR latitude > 90);
UPDATE shops SET longitude = NULL WHERE longitude IS NOT NULL AND (longitude < -180 OR longitude > 180);
UPDATE districts SET name = INITCAP(TRIM(name)) WHERE name IS NOT NULL;
UPDATE talukas SET name = INITCAP(TRIM(name)) WHERE name IS NOT NULL;
UPDATE villages SET name = INITCAP(TRIM(name)) WHERE name IS NOT NULL;
UPDATE shops SET district = INITCAP(TRIM(district)) WHERE district IS NOT NULL;
UPDATE shops SET taluka = INITCAP(TRIM(taluka)) WHERE taluka IS NOT NULL;
UPDATE shops SET village = INITCAP(TRIM(village)) WHERE village IS NOT NULL;
