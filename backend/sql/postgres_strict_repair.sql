-- STRICT REPAIR MIGRATION (PostgreSQL)
-- ALTER-only, no data deletion.

BEGIN;

-- 1) Add missing hierarchy link column (nullable first)
ALTER TABLE districts ADD COLUMN IF NOT EXISTS state_id BIGINT;

-- 2) Ensure states exist for backfill mapping
INSERT INTO states(name) VALUES
('Maharashtra'),('Gujarat'),('Karnataka'),('Tamil Nadu'),('Uttar Pradesh'),
('Rajasthan'),('Madhya Pradesh'),('Telangana'),('West Bengal'),('Bihar'),('Andhra Pradesh'),('Unknown')
ON CONFLICT (name) DO NOTHING;

-- 3) Backfill district->state mapping
WITH map(state_name, district_name) AS (
    VALUES
    ('Maharashtra','Ahmednagar'),('Maharashtra','Amravati'),('Maharashtra','Aurangabad'),('Maharashtra','Jalgaon'),('Maharashtra','Kolhapur'),
    ('Maharashtra','Nagpur'),('Maharashtra','Nashik'),('Maharashtra','Pune'),('Maharashtra','Satara'),('Maharashtra','Solapur'),

    ('Gujarat','Ahmedabad'),('Gujarat','Bhavnagar'),('Gujarat','Gandhinagar'),('Gujarat','Jamnagar'),('Gujarat','Junagadh'),
    ('Gujarat','Kutch'),('Gujarat','Mehsana'),('Gujarat','Rajkot'),('Gujarat','Surat'),('Gujarat','Vadodara'),

    ('Karnataka','Ballari'),('Karnataka','Belagavi'),('Karnataka','Bengaluru Urban'),('Karnataka','Dakshina Kannada'),('Karnataka','Dharwad'),
    ('Karnataka','Kalaburagi'),('Karnataka','Mysuru'),('Karnataka','Shivamogga'),('Karnataka','Tumakuru'),('Karnataka','Udupi'),

    ('Tamil Nadu','Chennai'),('Tamil Nadu','Coimbatore'),('Tamil Nadu','Erode'),('Tamil Nadu','Madurai'),('Tamil Nadu','Salem'),
    ('Tamil Nadu','Thanjavur'),('Tamil Nadu','Thoothukudi'),('Tamil Nadu','Tiruchirappalli'),('Tamil Nadu','Tirunelveli'),('Tamil Nadu','Vellore'),

    ('Uttar Pradesh','Agra'),('Uttar Pradesh','Bareilly'),('Uttar Pradesh','Gautam Buddha Nagar'),('Uttar Pradesh','Ghaziabad'),('Uttar Pradesh','Gorakhpur'),
    ('Uttar Pradesh','Kanpur Nagar'),('Uttar Pradesh','Lucknow'),('Uttar Pradesh','Meerut'),('Uttar Pradesh','Prayagraj'),('Uttar Pradesh','Varanasi'),

    ('Rajasthan','Ajmer'),('Rajasthan','Alwar'),('Rajasthan','Bharatpur'),('Rajasthan','Bikaner'),('Rajasthan','Jaipur'),
    ('Rajasthan','Jodhpur'),('Rajasthan','Kota'),('Rajasthan','Pali'),('Rajasthan','Sikar'),('Rajasthan','Udaipur'),

    ('Madhya Pradesh','Bhopal'),('Madhya Pradesh','Dewas'),('Madhya Pradesh','Gwalior'),('Madhya Pradesh','Indore'),('Madhya Pradesh','Jabalpur'),
    ('Madhya Pradesh','Ratlam'),('Madhya Pradesh','Rewa'),('Madhya Pradesh','Sagar'),('Madhya Pradesh','Satna'),('Madhya Pradesh','Ujjain'),

    ('Telangana','Adilabad'),('Telangana','Hyderabad'),('Telangana','Karimnagar'),('Telangana','Khammam'),('Telangana','Mahabubnagar'),
    ('Telangana','Medchal Malkajgiri'),('Telangana','Nalgonda'),('Telangana','Nizamabad'),('Telangana','Rangareddy'),('Telangana','Warangal'),

    ('West Bengal','Darjeeling'),('West Bengal','Hooghly'),('West Bengal','Howrah'),('West Bengal','Kolkata'),('West Bengal','Murshidabad'),
    ('West Bengal','Nadia'),('West Bengal','North 24 Parganas'),('West Bengal','Paschim Medinipur'),('West Bengal','Purba Bardhaman'),('West Bengal','South 24 Parganas'),

    ('Bihar','Bhagalpur'),('Bihar','Darbhanga'),('Bihar','Gaya'),('Bihar','Muzaffarpur'),('Bihar','Nalanda'),
    ('Bihar','Patna'),('Bihar','Purnia'),('Bihar','Rohtas'),('Bihar','Samastipur'),('Bihar','Siwan'),

    ('Andhra Pradesh','Anantapur'),('Andhra Pradesh','Chittoor'),('Andhra Pradesh','East Godavari'),('Andhra Pradesh','Guntur'),('Andhra Pradesh','Krishna'),
    ('Andhra Pradesh','Kurnool'),('Andhra Pradesh','Nellore'),('Andhra Pradesh','Prakasam'),('Andhra Pradesh','Visakhapatnam'),('Andhra Pradesh','West Godavari')
)
UPDATE districts d
SET state_id = s.id
FROM map m
JOIN states s ON LOWER(s.name)=LOWER(m.state_name)
WHERE LOWER(d.name)=LOWER(m.district_name)
  AND d.state_id IS NULL;

-- 4) Fill any remaining unmapped districts safely
UPDATE districts
SET state_id = (SELECT id FROM states WHERE name = 'Unknown')
WHERE state_id IS NULL;

-- 5) Apply strict constraints after backfill
ALTER TABLE districts ALTER COLUMN state_id SET NOT NULL;

ALTER TABLE districts DROP CONSTRAINT IF EXISTS uk_districts_name;
ALTER TABLE districts DROP CONSTRAINT IF EXISTS uk_districts_name_state;
ALTER TABLE districts ADD CONSTRAINT uk_districts_name_state UNIQUE (name, state_id);

ALTER TABLE districts DROP CONSTRAINT IF EXISTS fk_districts_state;
ALTER TABLE districts
ADD CONSTRAINT fk_districts_state FOREIGN KEY (state_id) REFERENCES states(id) ON DELETE CASCADE;

-- 6) Indexes for hierarchy performance
CREATE INDEX IF NOT EXISTS idx_districts_state_id ON districts(state_id);
CREATE INDEX IF NOT EXISTS idx_districts_state_name ON districts(state_id, name);

-- 7) Resolve duplicate owner FK on shops and keep canonical one
ALTER TABLE shops DROP CONSTRAINT IF EXISTS fkrduswa89ayj0poad3l70nag19;
ALTER TABLE shops DROP CONSTRAINT IF EXISTS fk_shops_owner;
ALTER TABLE shops
ADD CONSTRAINT fk_shops_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE;

-- 8) Defaults for frequently violated NOT NULL timestamp columns (safe, backward-compatible)
ALTER TABLE users ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE shops ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE orders ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE orders ALTER COLUMN updated_at SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE cart ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE cart ALTER COLUMN updated_at SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE notifications ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE feedbacks ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE reviews ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE products ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;

COMMIT;
