-- demo_shops_seed.sql (MySQL 8+)
-- Prerequisite: location hierarchy seeded and users table available.

INSERT INTO users (
    name, email, password, phone, district, taluka, village, role, verified, active, created_at, updated_at
)
SELECT 'Pune Agro Center Owner', 'demo.shop.pune@agroseva.com',
       '$2a$10$aMzXvBVJfhez0dZnXJSWWeSh8LsnhX0oYVCzzorroCrYWUHhgeMR2',
       '9000002001', 'Pune', 'Pune Sadar', 'Pune Sadar Village A', 'SHOPKEEPER', TRUE, TRUE, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'demo.shop.pune@agroseva.com');

INSERT INTO users (
    name, email, password, phone, district, taluka, village, role, verified, active, created_at, updated_at
)
SELECT 'Nashik Seed Hub Owner', 'demo.shop.nashik@agroseva.com',
       '$2a$10$aMzXvBVJfhez0dZnXJSWWeSh8LsnhX0oYVCzzorroCrYWUHhgeMR2',
       '9000002002', 'Nashik', 'Nashik Sadar', 'Nashik Sadar Village A', 'SHOPKEEPER', TRUE, TRUE, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'demo.shop.nashik@agroseva.com');

INSERT INTO users (
    name, email, password, phone, district, taluka, village, role, verified, active, created_at, updated_at
)
SELECT 'Ahmednagar Krishi Owner', 'demo.shop.ahmednagar@agroseva.com',
       '$2a$10$aMzXvBVJfhez0dZnXJSWWeSh8LsnhX0oYVCzzorroCrYWUHhgeMR2',
       '9000002003', 'Ahmednagar', 'Ahmednagar Sadar', 'Ahmednagar Sadar Village A', 'SHOPKEEPER', TRUE, TRUE, NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'demo.shop.ahmednagar@agroseva.com');

INSERT INTO shops (
    owner_id, name, description, address, location, phone, email,
    district, taluka, village, latitude, longitude, category,
    rating, review_count, verified, active, created_at, updated_at
)
SELECT u.id,
       'Pune Agro Inputs',
       'Seeds, fertilizers and crop advisory',
       'Market Yard, Pune',
       'Market Yard, Pune',
       '9000003001',
       u.email,
       'Pune', 'Pune Sadar', 'Pune Sadar Village A',
       18.5204, 73.8567,
       'Input Store',
       4.6, 125, TRUE, TRUE, NOW(), NOW()
FROM users u
WHERE u.email = 'demo.shop.pune@agroseva.com'
  AND NOT EXISTS (SELECT 1 FROM shops s WHERE LOWER(s.name) = LOWER('Pune Agro Inputs'));

INSERT INTO shops (
    owner_id, name, description, address, location, phone, email,
    district, taluka, village, latitude, longitude, category,
    rating, review_count, verified, active, created_at, updated_at
)
SELECT u.id,
       'Nashik Farmer Support',
       'Pesticides and irrigation accessories',
       'CBS Road, Nashik',
       'CBS Road, Nashik',
       '9000003002',
       u.email,
       'Nashik', 'Nashik Sadar', 'Nashik Sadar Village A',
       19.9975, 73.7898,
       'Agri Services',
       4.4, 98, TRUE, TRUE, NOW(), NOW()
FROM users u
WHERE u.email = 'demo.shop.nashik@agroseva.com'
  AND NOT EXISTS (SELECT 1 FROM shops s WHERE LOWER(s.name) = LOWER('Nashik Farmer Support'));

INSERT INTO shops (
    owner_id, name, description, address, location, phone, email,
    district, taluka, village, latitude, longitude, category,
    rating, review_count, verified, active, created_at, updated_at
)
SELECT u.id,
       'Ahmednagar Krishi Seva',
       'Farm tools and nutrient solutions',
       'Station Road, Ahmednagar',
       'Station Road, Ahmednagar',
       '9000003003',
       u.email,
       'Ahmednagar', 'Ahmednagar Sadar', 'Ahmednagar Sadar Village A',
       19.0952, 74.7496,
       'Input Store',
       4.5, 112, TRUE, TRUE, NOW(), NOW()
FROM users u
WHERE u.email = 'demo.shop.ahmednagar@agroseva.com'
  AND NOT EXISTS (SELECT 1 FROM shops s WHERE LOWER(s.name) = LOWER('Ahmednagar Krishi Seva'));
