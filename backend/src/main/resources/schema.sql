-- AgroSeva Connect Database Schema
-- PostgreSQL Database Script

-- Create Database (run this separately: CREATE DATABASE agroseva_connect;)

-- Drop existing tables if they exist
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS feedbacks CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS shops CASCADE;
DROP TABLE IF EXISTS system_settings CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Create enum types
CREATE TYPE user_role AS ENUM ('ADMIN', 'SHOPKEEPER', 'FARMER');
CREATE TYPE feedback_type_enum AS ENUM ('SUGGESTION', 'COMPLAINT', 'SHOP_ISSUE', 'GENERAL');
CREATE TYPE feedback_status_enum AS ENUM ('PENDING', 'UNDER_REVIEW', 'RESOLVED');
CREATE TYPE price_status_enum AS ENUM ('FAIR', 'OVERPRICED', 'UNDERPRICED');

-- Users Table
CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  district VARCHAR(100),
  taluka VARCHAR(100),
  village VARCHAR(100),
  role user_role NOT NULL DEFAULT 'FARMER',
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reset_token VARCHAR(255),
  reset_token_expiry TIMESTAMP
);

CREATE INDEX idx_email ON users(email);
CREATE INDEX idx_phone ON users(phone);
CREATE INDEX idx_role ON users(role);

-- System Settings Table
CREATE TABLE system_settings (
  id BIGSERIAL PRIMARY KEY,
  setting_key VARCHAR(120) NOT NULL UNIQUE,
  setting_value VARCHAR(500) NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_system_settings_key ON system_settings(setting_key);

-- Shops Table
CREATE TABLE shops (
  id BIGSERIAL PRIMARY KEY,
  owner_id BIGINT NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  address VARCHAR(500),
  location VARCHAR(500) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255),
  district VARCHAR(100) NOT NULL,
  taluka VARCHAR(100),
  village VARCHAR(100),
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  category VARCHAR(120),
  rating DOUBLE PRECISION DEFAULT 0.0,
  review_count INT DEFAULT 0,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_district ON shops(district);
CREATE INDEX idx_taluka ON shops(taluka);
CREATE INDEX idx_village ON shops(village);
CREATE INDEX idx_shop_category ON shops(category);
CREATE INDEX idx_shop_lat_lng ON shops(latitude, longitude);
CREATE INDEX idx_owner_id ON shops(owner_id);
CREATE INDEX idx_verified ON shops(verified);

-- Products Table
CREATE TABLE products (
  id BIGSERIAL PRIMARY KEY,
  shop_id BIGINT NOT NULL,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  description TEXT,
  unit VARCHAR(50) NOT NULL,
  price DOUBLE PRECISION NOT NULL,
  original_price DOUBLE PRECISION,
  quantity INT NOT NULL DEFAULT 0,
  price_status price_status_enum DEFAULT 'FAIR',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
);

CREATE INDEX idx_shop_id ON products(shop_id);
CREATE INDEX idx_category ON products(category);
CREATE INDEX idx_price_status ON products(price_status);

-- Reviews Table
CREATE TABLE reviews (
  id BIGSERIAL PRIMARY KEY,
  shop_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE (shop_id, user_id)
);

CREATE INDEX idx_reviews_shop_id ON reviews(shop_id);
CREATE INDEX idx_reviews_user_id ON reviews(user_id);

-- Feedbacks Table
CREATE TABLE feedbacks (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  district VARCHAR(100) NOT NULL,
  feedback_type feedback_type_enum NOT NULL,
  subject VARCHAR(255) NOT NULL,
  message TEXT,
  admin_response TEXT,
  status feedback_status_enum DEFAULT 'PENDING',
  subscribed_to_updates BOOLEAN DEFAULT FALSE,
  allow_contact BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  responded_at TIMESTAMP NULL,
  resolved_at TIMESTAMP NULL
);

CREATE INDEX idx_feedback_email ON feedbacks(email);
CREATE INDEX idx_feedback_status ON feedbacks(status);
CREATE INDEX idx_feedback_district ON feedbacks(district);
CREATE INDEX idx_feedback_created_at ON feedbacks(created_at);

-- Sample Data - Users
INSERT INTO users (name, email, password, phone, district, role, verified, active) VALUES
('Admin User', 'admin@agroseva.com', '$2a$10$aMzXvBVJfhez0dZnXJSWWeSh8LsnhX0oYVCzzorroCrYWUHhgeMR2', '9876543210', 'Nashik', 'ADMIN', TRUE, TRUE),
('Rajesh Kumar', 'rajesh@agroseva.com', '$2a$10$aMzXvBVJfhez0dZnXJSWWeSh8LsnhX0oYVCzzorroCrYWUHhgeMR2', '9876543211', 'Nashik', 'SHOPKEEPER', TRUE, TRUE),
('Priya Singh', 'priya@agroseva.com', '$2a$10$aMzXvBVJfhez0dZnXJSWWeSh8LsnhX0oYVCzzorroCrYWUHhgeMR2', '9876543212', 'Pune', 'SHOPKEEPER', TRUE, TRUE),
('Farmer User', 'farmer@agroseva.com', '$2a$10$aMzXvBVJfhez0dZnXJSWWeSh8LsnhX0oYVCzzorroCrYWUHhgeMR2', '9876543213', 'Nashik', 'FARMER', TRUE, TRUE);


-- Sample Data - Shops
INSERT INTO shops (owner_id, name, description, address, location, phone, email, district, taluka, village, latitude, longitude, category, rating, review_count, verified, active) VALUES
(2, 'Prime Agricultural Store', 'Trusted supplier of quality agricultural inputs', 'Main Market, Nashik', 'Main Market, Nashik', '9876543211', 'rajesh@agroseva.com', 'Nashik', 'Nashik', 'Village A', 19.9975, 73.7898, 'Input Store', 4.8, 245, TRUE, TRUE),
(3, 'Green Farmer Solutions', 'Expert guidance and best prices guaranteed', 'Village Road, Pune', 'Village Road, Pune', '9876543212', 'priya@agroseva.com', 'Pune', 'Baramati', 'Village B', 18.1510, 74.5770, 'Agri Services', 4.6, 189, TRUE, TRUE);

-- Sample Data - Products
INSERT INTO products (shop_id, name, category, description, unit, price, original_price, quantity, price_status, active) VALUES
(1, 'Premium Wheat Seeds', 'Seeds', 'High-quality wheat seeds for maximum yield', 'kg', 450, 500, 250, 'FAIR', TRUE),
(1, 'High-Yield Rice', 'Seeds', 'Superior quality rice seeds', 'kg', 580, 600, 180, 'FAIR', TRUE),
(1, 'Urea Fertilizer', 'Fertilizers', 'Organic urea fertilizer', 'kg', 280, 250, 500, 'OVERPRICED', TRUE),
(1, 'NPK Complex', 'Fertilizers', 'Balanced NPK fertilizer', 'kg', 320, 330, 300, 'FAIR', TRUE),
(2, 'Organic Pesticide', 'Pesticides', 'Natural organic pesticide', 'litre', 450, 470, 100, 'FAIR', TRUE),
(2, 'Farm Tools Set', 'Tools', 'Complete farm tools set', 'set', 2500, 2800, 50, 'FAIR', TRUE);

-- Sample Data - Feedbacks
INSERT INTO feedbacks (name, email, phone, district, feedback_type, subject, message, status, subscribed_to_updates, allow_contact) VALUES
('Rajesh Kumar', 'rajesh@example.com', '9876543214', 'Nashik', 'COMPLAINT', 'High fertilizer prices', 'Fertilizer prices are too high compared to government rates', 'PENDING', TRUE, TRUE),
('Priya Singh', 'priya@example.com', '9876543215', 'Pune', 'SUGGESTION', 'Add delivery service', 'Please add home delivery option for products', 'UNDER_REVIEW', FALSE, FALSE);

-- Sample Data - System Settings
INSERT INTO system_settings (setting_key, setting_value) VALUES
('supportEmail', 'support@agroseva.com'),
('platformNotice', ''),
('maintenanceMode', 'false'),
('autoVerifyShops', 'false'),
('allowRegistrations', 'true');

-- Create Indexes for Performance
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_shops_rating ON shops(rating DESC);
CREATE INDEX idx_products_price ON products(price);
CREATE INDEX idx_feedbacks_status ON feedbacks(status);

-- Commit
COMMIT;
