-- seed_locations.sql (MySQL 8+)
-- Idempotent location seed: 11 states, 110 districts, talukas and villages.

INSERT INTO states (name) VALUES
('Maharashtra'),
('Gujarat'),
('Karnataka'),
('Tamil Nadu'),
('Uttar Pradesh'),
('Rajasthan'),
('Madhya Pradesh'),
('Telangana'),
('West Bengal'),
('Bihar'),
('Andhra Pradesh')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO districts (name, state_id)
SELECT d.district_name, s.id
FROM (
    SELECT 'Maharashtra' AS state_name, 'Ahmednagar' AS district_name UNION ALL
    SELECT 'Maharashtra', 'Amravati' UNION ALL
    SELECT 'Maharashtra', 'Aurangabad' UNION ALL
    SELECT 'Maharashtra', 'Jalgaon' UNION ALL
    SELECT 'Maharashtra', 'Kolhapur' UNION ALL
    SELECT 'Maharashtra', 'Nagpur' UNION ALL
    SELECT 'Maharashtra', 'Nashik' UNION ALL
    SELECT 'Maharashtra', 'Pune' UNION ALL
    SELECT 'Maharashtra', 'Satara' UNION ALL
    SELECT 'Maharashtra', 'Solapur' UNION ALL

    SELECT 'Gujarat', 'Ahmedabad' UNION ALL
    SELECT 'Gujarat', 'Bhavnagar' UNION ALL
    SELECT 'Gujarat', 'Gandhinagar' UNION ALL
    SELECT 'Gujarat', 'Jamnagar' UNION ALL
    SELECT 'Gujarat', 'Junagadh' UNION ALL
    SELECT 'Gujarat', 'Kutch' UNION ALL
    SELECT 'Gujarat', 'Mehsana' UNION ALL
    SELECT 'Gujarat', 'Rajkot' UNION ALL
    SELECT 'Gujarat', 'Surat' UNION ALL
    SELECT 'Gujarat', 'Vadodara' UNION ALL

    SELECT 'Karnataka', 'Ballari' UNION ALL
    SELECT 'Karnataka', 'Belagavi' UNION ALL
    SELECT 'Karnataka', 'Bengaluru Urban' UNION ALL
    SELECT 'Karnataka', 'Dakshina Kannada' UNION ALL
    SELECT 'Karnataka', 'Dharwad' UNION ALL
    SELECT 'Karnataka', 'Kalaburagi' UNION ALL
    SELECT 'Karnataka', 'Mysuru' UNION ALL
    SELECT 'Karnataka', 'Shivamogga' UNION ALL
    SELECT 'Karnataka', 'Tumakuru' UNION ALL
    SELECT 'Karnataka', 'Udupi' UNION ALL

    SELECT 'Tamil Nadu', 'Chennai' UNION ALL
    SELECT 'Tamil Nadu', 'Coimbatore' UNION ALL
    SELECT 'Tamil Nadu', 'Erode' UNION ALL
    SELECT 'Tamil Nadu', 'Madurai' UNION ALL
    SELECT 'Tamil Nadu', 'Salem' UNION ALL
    SELECT 'Tamil Nadu', 'Thanjavur' UNION ALL
    SELECT 'Tamil Nadu', 'Thoothukudi' UNION ALL
    SELECT 'Tamil Nadu', 'Tiruchirappalli' UNION ALL
    SELECT 'Tamil Nadu', 'Tirunelveli' UNION ALL
    SELECT 'Tamil Nadu', 'Vellore' UNION ALL

    SELECT 'Uttar Pradesh', 'Agra' UNION ALL
    SELECT 'Uttar Pradesh', 'Bareilly' UNION ALL
    SELECT 'Uttar Pradesh', 'Gautam Buddha Nagar' UNION ALL
    SELECT 'Uttar Pradesh', 'Ghaziabad' UNION ALL
    SELECT 'Uttar Pradesh', 'Gorakhpur' UNION ALL
    SELECT 'Uttar Pradesh', 'Kanpur Nagar' UNION ALL
    SELECT 'Uttar Pradesh', 'Lucknow' UNION ALL
    SELECT 'Uttar Pradesh', 'Meerut' UNION ALL
    SELECT 'Uttar Pradesh', 'Prayagraj' UNION ALL
    SELECT 'Uttar Pradesh', 'Varanasi' UNION ALL

    SELECT 'Rajasthan', 'Ajmer' UNION ALL
    SELECT 'Rajasthan', 'Alwar' UNION ALL
    SELECT 'Rajasthan', 'Bharatpur' UNION ALL
    SELECT 'Rajasthan', 'Bikaner' UNION ALL
    SELECT 'Rajasthan', 'Jaipur' UNION ALL
    SELECT 'Rajasthan', 'Jodhpur' UNION ALL
    SELECT 'Rajasthan', 'Kota' UNION ALL
    SELECT 'Rajasthan', 'Pali' UNION ALL
    SELECT 'Rajasthan', 'Sikar' UNION ALL
    SELECT 'Rajasthan', 'Udaipur' UNION ALL

    SELECT 'Madhya Pradesh', 'Bhopal' UNION ALL
    SELECT 'Madhya Pradesh', 'Dewas' UNION ALL
    SELECT 'Madhya Pradesh', 'Gwalior' UNION ALL
    SELECT 'Madhya Pradesh', 'Indore' UNION ALL
    SELECT 'Madhya Pradesh', 'Jabalpur' UNION ALL
    SELECT 'Madhya Pradesh', 'Ratlam' UNION ALL
    SELECT 'Madhya Pradesh', 'Rewa' UNION ALL
    SELECT 'Madhya Pradesh', 'Sagar' UNION ALL
    SELECT 'Madhya Pradesh', 'Satna' UNION ALL
    SELECT 'Madhya Pradesh', 'Ujjain' UNION ALL

    SELECT 'Telangana', 'Adilabad' UNION ALL
    SELECT 'Telangana', 'Hyderabad' UNION ALL
    SELECT 'Telangana', 'Karimnagar' UNION ALL
    SELECT 'Telangana', 'Khammam' UNION ALL
    SELECT 'Telangana', 'Mahabubnagar' UNION ALL
    SELECT 'Telangana', 'Medchal Malkajgiri' UNION ALL
    SELECT 'Telangana', 'Nalgonda' UNION ALL
    SELECT 'Telangana', 'Nizamabad' UNION ALL
    SELECT 'Telangana', 'Rangareddy' UNION ALL
    SELECT 'Telangana', 'Warangal' UNION ALL

    SELECT 'West Bengal', 'Darjeeling' UNION ALL
    SELECT 'West Bengal', 'Hooghly' UNION ALL
    SELECT 'West Bengal', 'Howrah' UNION ALL
    SELECT 'West Bengal', 'Kolkata' UNION ALL
    SELECT 'West Bengal', 'Murshidabad' UNION ALL
    SELECT 'West Bengal', 'Nadia' UNION ALL
    SELECT 'West Bengal', 'North 24 Parganas' UNION ALL
    SELECT 'West Bengal', 'Paschim Medinipur' UNION ALL
    SELECT 'West Bengal', 'Purba Bardhaman' UNION ALL
    SELECT 'West Bengal', 'South 24 Parganas' UNION ALL

    SELECT 'Bihar', 'Bhagalpur' UNION ALL
    SELECT 'Bihar', 'Darbhanga' UNION ALL
    SELECT 'Bihar', 'Gaya' UNION ALL
    SELECT 'Bihar', 'Muzaffarpur' UNION ALL
    SELECT 'Bihar', 'Nalanda' UNION ALL
    SELECT 'Bihar', 'Patna' UNION ALL
    SELECT 'Bihar', 'Purnia' UNION ALL
    SELECT 'Bihar', 'Rohtas' UNION ALL
    SELECT 'Bihar', 'Samastipur' UNION ALL
    SELECT 'Bihar', 'Siwan' UNION ALL

    SELECT 'Andhra Pradesh', 'Anantapur' UNION ALL
    SELECT 'Andhra Pradesh', 'Chittoor' UNION ALL
    SELECT 'Andhra Pradesh', 'East Godavari' UNION ALL
    SELECT 'Andhra Pradesh', 'Guntur' UNION ALL
    SELECT 'Andhra Pradesh', 'Krishna' UNION ALL
    SELECT 'Andhra Pradesh', 'Kurnool' UNION ALL
    SELECT 'Andhra Pradesh', 'Nellore' UNION ALL
    SELECT 'Andhra Pradesh', 'Prakasam' UNION ALL
    SELECT 'Andhra Pradesh', 'Visakhapatnam' UNION ALL
    SELECT 'Andhra Pradesh', 'West Godavari'
) d
JOIN states s ON s.name = d.state_name
ON DUPLICATE KEY UPDATE state_id = VALUES(state_id);

INSERT INTO talukas (name, district_id)
SELECT CONCAT(d.name, ' Sadar'), d.id
FROM districts d
LEFT JOIN talukas t
    ON t.district_id = d.id
   AND t.name = CONCAT(d.name, ' Sadar')
WHERE t.id IS NULL;

INSERT INTO talukas (name, district_id)
SELECT CONCAT(d.name, ' Rural'), d.id
FROM districts d
LEFT JOIN talukas t
    ON t.district_id = d.id
   AND t.name = CONCAT(d.name, ' Rural')
WHERE t.id IS NULL;

INSERT INTO villages (name, taluka_id)
SELECT CONCAT(t.name, ' Village A'), t.id
FROM talukas t
LEFT JOIN villages v
    ON v.taluka_id = t.id
   AND v.name = CONCAT(t.name, ' Village A')
WHERE v.id IS NULL;

INSERT INTO villages (name, taluka_id)
SELECT CONCAT(t.name, ' Village B'), t.id
FROM talukas t
LEFT JOIN villages v
    ON v.taluka_id = t.id
   AND v.name = CONCAT(t.name, ' Village B')
WHERE v.id IS NULL;
