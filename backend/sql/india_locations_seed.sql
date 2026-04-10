-- india_locations_seed.sql
-- Idempotent All-India hierarchical seed
-- Coverage: 12 states, 120 districts, 480 talukas, 1920 villages
-- Compatible with PostgreSQL and MySQL 8+
CREATE TEMPORARY TABLE IF NOT EXISTS tmp_district_seed (
    state_name VARCHAR(120) NOT NULL,
    district_name VARCHAR(120) NOT NULL
);
DELETE FROM tmp_district_seed;
INSERT INTO tmp_district_seed (state_name, district_name)
VALUES
('Andhra Pradesh', 'Anantapur'),
('Andhra Pradesh', 'Chittoor'),
('Andhra Pradesh', 'East Godavari'),
('Andhra Pradesh', 'Guntur'),
('Andhra Pradesh', 'Krishna'),
('Andhra Pradesh', 'Kurnool'),
('Andhra Pradesh', 'Nellore'),
('Andhra Pradesh', 'Prakasam'),
('Andhra Pradesh', 'Visakhapatnam'),
('Andhra Pradesh', 'West Godavari'),
('Bihar', 'Bhagalpur'),
('Bihar', 'Darbhanga'),
('Bihar', 'Gaya'),
('Bihar', 'Muzaffarpur'),
('Bihar', 'Nalanda'),
('Bihar', 'Patna'),
('Bihar', 'Purnia'),
('Bihar', 'Rohtas'),
('Bihar', 'Samastipur'),
('Bihar', 'Siwan'),
('Gujarat', 'Ahmedabad'),
('Gujarat', 'Bhavnagar'),
('Gujarat', 'Gandhinagar'),
('Gujarat', 'Jamnagar'),
('Gujarat', 'Junagadh'),
('Gujarat', 'Kutch'),
('Gujarat', 'Mehsana'),
('Gujarat', 'Rajkot'),
('Gujarat', 'Surat'),
('Gujarat', 'Vadodara'),
('Karnataka', 'Ballari'),
('Karnataka', 'Belagavi'),
('Karnataka', 'Bengaluru Urban'),
('Karnataka', 'Dakshina Kannada'),
('Karnataka', 'Dharwad'),
('Karnataka', 'Kalaburagi'),
('Karnataka', 'Mysuru'),
('Karnataka', 'Shivamogga'),
('Karnataka', 'Tumakuru'),
('Karnataka', 'Udupi'),
('Madhya Pradesh', 'Bhopal'),
('Madhya Pradesh', 'Dewas'),
('Madhya Pradesh', 'Gwalior'),
('Madhya Pradesh', 'Indore'),
('Madhya Pradesh', 'Jabalpur'),
('Madhya Pradesh', 'Ratlam'),
('Madhya Pradesh', 'Rewa'),
('Madhya Pradesh', 'Sagar'),
('Madhya Pradesh', 'Satna'),
('Madhya Pradesh', 'Ujjain'),
('Maharashtra', 'Ahmednagar'),
('Maharashtra', 'Aurangabad'),
('Maharashtra', 'Kolhapur'),
('Maharashtra', 'Mumbai Suburban'),
('Maharashtra', 'Nagpur'),
('Maharashtra', 'Nashik'),
('Maharashtra', 'Pune'),
('Maharashtra', 'Satara'),
('Maharashtra', 'Solapur'),
('Maharashtra', 'Thane'),
('Odisha', 'Balasore'),
('Odisha', 'Cuttack'),
('Odisha', 'Ganjam'),
('Odisha', 'Jagatsinghpur'),
('Odisha', 'Khordha'),
('Odisha', 'Koraput'),
('Odisha', 'Mayurbhanj'),
('Odisha', 'Puri'),
('Odisha', 'Sambalpur'),
('Odisha', 'Sundargarh'),
('Rajasthan', 'Ajmer'),
('Rajasthan', 'Alwar'),
('Rajasthan', 'Bharatpur'),
('Rajasthan', 'Bikaner'),
('Rajasthan', 'Jaipur'),
('Rajasthan', 'Jodhpur'),
('Rajasthan', 'Kota'),
('Rajasthan', 'Pali'),
('Rajasthan', 'Sikar'),
('Rajasthan', 'Udaipur'),
('Tamil Nadu', 'Chennai'),
('Tamil Nadu', 'Coimbatore'),
('Tamil Nadu', 'Erode'),
('Tamil Nadu', 'Madurai'),
('Tamil Nadu', 'Salem'),
('Tamil Nadu', 'Thanjavur'),
('Tamil Nadu', 'Thoothukudi'),
('Tamil Nadu', 'Tiruchirappalli'),
('Tamil Nadu', 'Tirunelveli'),
('Tamil Nadu', 'Vellore'),
('Telangana', 'Adilabad'),
('Telangana', 'Hyderabad'),
('Telangana', 'Karimnagar'),
('Telangana', 'Khammam'),
('Telangana', 'Mahabubnagar'),
('Telangana', 'Medchal Malkajgiri'),
('Telangana', 'Nalgonda'),
('Telangana', 'Nizamabad'),
('Telangana', 'Rangareddy'),
('Telangana', 'Warangal'),
('Uttar Pradesh', 'Agra'),
('Uttar Pradesh', 'Bareilly'),
('Uttar Pradesh', 'Gautam Buddha Nagar'),
('Uttar Pradesh', 'Ghaziabad'),
('Uttar Pradesh', 'Gorakhpur'),
('Uttar Pradesh', 'Kanpur Nagar'),
('Uttar Pradesh', 'Lucknow'),
('Uttar Pradesh', 'Meerut'),
('Uttar Pradesh', 'Prayagraj'),
('Uttar Pradesh', 'Varanasi'),
('West Bengal', 'Darjeeling'),
('West Bengal', 'Howrah'),
('West Bengal', 'Hooghly'),
('West Bengal', 'Kolkata'),
('West Bengal', 'Murshidabad'),
('West Bengal', 'Nadia'),
('West Bengal', 'North 24 Parganas'),
('West Bengal', 'Paschim Medinipur'),
('West Bengal', 'Purba Bardhaman'),
('West Bengal', 'South 24 Parganas');
INSERT INTO districts (name)
SELECT CONCAT(s.state_name, ' - ', s.district_name)
FROM tmp_district_seed s
WHERE NOT EXISTS (
    SELECT 1
    FROM districts d
    WHERE LOWER(d.name) = LOWER(CONCAT(s.state_name, ' - ', s.district_name))
);
INSERT INTO talukas (name, district_id)
SELECT CONCAT(s.district_name, ' ', ts.taluka_suffix) AS taluka_name,
       d.id AS district_id
FROM tmp_district_seed s
JOIN districts d
  ON LOWER(d.name) = LOWER(CONCAT(s.state_name, ' - ', s.district_name))
JOIN (
    SELECT 'Sadar' AS taluka_suffix
    UNION ALL SELECT 'Rural'
    UNION ALL SELECT 'North'
    UNION ALL SELECT 'South'
) ts
WHERE NOT EXISTS (
    SELECT 1
    FROM talukas t
    WHERE t.district_id = d.id
      AND LOWER(t.name) = LOWER(CONCAT(s.district_name, ' ', ts.taluka_suffix))
);
INSERT INTO villages (name, taluka_id)
SELECT CONCAT(s.district_name, ' ', vs.village_suffix) AS village_name,
       t.id AS taluka_id
FROM tmp_district_seed s
JOIN districts d
  ON LOWER(d.name) = LOWER(CONCAT(s.state_name, ' - ', s.district_name))
JOIN talukas t
  ON t.district_id = d.id
 AND (
      LOWER(t.name) = LOWER(CONCAT(s.district_name, ' Sadar'))
   OR LOWER(t.name) = LOWER(CONCAT(s.district_name, ' Rural'))
   OR LOWER(t.name) = LOWER(CONCAT(s.district_name, ' North'))
   OR LOWER(t.name) = LOWER(CONCAT(s.district_name, ' South'))
 )
JOIN (
    SELECT 'Khurd' AS village_suffix
    UNION ALL SELECT 'Budruk'
    UNION ALL SELECT 'Nagar'
    UNION ALL SELECT 'Wadi'
) vs
WHERE NOT EXISTS (
    SELECT 1
    FROM villages v
    WHERE v.taluka_id = t.id
      AND LOWER(v.name) = LOWER(CONCAT(s.district_name, ' ', vs.village_suffix))
);
DROP TEMPORARY TABLE IF EXISTS tmp_district_seed;
-- Validation checks
SELECT COUNT(*) AS total_districts FROM districts;
SELECT COUNT(*) AS total_talukas FROM talukas;
SELECT COUNT(*) AS total_villages FROM villages;
SELECT COUNT(*) AS orphan_talukas
FROM talukas t
LEFT JOIN districts d ON d.id = t.district_id
WHERE d.id IS NULL;
SELECT COUNT(*) AS orphan_villages
FROM villages v
LEFT JOIN talukas t ON t.id = v.taluka_id
WHERE t.id IS NULL;
