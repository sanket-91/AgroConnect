-- PostgreSQL runtime bootstrap and legacy schema migration.
-- Top-level statements are separated with @@ so Spring SQL init keeps DO blocks intact.

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'users'
          AND column_name = 'id'
          AND udt_name = 'uuid'
    ) AND to_regclass('public.users_legacy_uuid') IS NULL THEN
        ALTER TABLE users RENAME TO users_legacy_uuid;
    END IF;

    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'shops'
          AND column_name = 'id'
          AND udt_name = 'uuid'
    ) AND to_regclass('public.shops_legacy_uuid') IS NULL THEN
        ALTER TABLE shops RENAME TO shops_legacy_uuid;
    END IF;

    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'products'
          AND column_name = 'id'
          AND udt_name = 'uuid'
    ) AND to_regclass('public.products_legacy_uuid') IS NULL THEN
        ALTER TABLE products RENAME TO products_legacy_uuid;
    END IF;
END $$@@

CREATE TABLE IF NOT EXISTS states (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    CONSTRAINT uk_states_name UNIQUE (name)
);@@

CREATE TABLE IF NOT EXISTS districts (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    state_id BIGINT,
    CONSTRAINT uk_districts_name_state UNIQUE (name, state_id)
);@@

CREATE TABLE IF NOT EXISTS talukas (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    district_id BIGINT NOT NULL,
    CONSTRAINT uk_talukas_name_district UNIQUE (name, district_id)
);@@

CREATE TABLE IF NOT EXISTS villages (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    taluka_id BIGINT NOT NULL,
    CONSTRAINT uk_villages_name_taluka UNIQUE (name, taluka_id)
);@@

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(255) NOT NULL,
    district VARCHAR(255),
    taluka VARCHAR(255),
    village VARCHAR(255),
    role VARCHAR(255) NOT NULL,
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    reset_token VARCHAR(255),
    reset_token_expiry TIMESTAMP
);@@

CREATE TABLE IF NOT EXISTS shops (
    id BIGSERIAL PRIMARY KEY,
    owner_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description VARCHAR(500),
    address VARCHAR(500),
    location VARCHAR(255) NOT NULL,
    phone VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    district VARCHAR(255) NOT NULL,
    taluka VARCHAR(255),
    village VARCHAR(255),
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    category VARCHAR(255),
    rating DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    review_count INTEGER,
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);@@

CREATE TABLE IF NOT EXISTS products (
    id BIGSERIAL PRIMARY KEY,
    shop_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(255) NOT NULL,
    description VARCHAR(255),
    unit VARCHAR(255) NOT NULL,
    price DOUBLE PRECISION NOT NULL,
    original_price DOUBLE PRECISION,
    quantity INTEGER NOT NULL DEFAULT 0,
    price_status VARCHAR(255) NOT NULL DEFAULT 'FAIR',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);@@

CREATE TABLE IF NOT EXISTS system_settings (
    id BIGSERIAL PRIMARY KEY,
    setting_key VARCHAR(255) NOT NULL UNIQUE,
    setting_value VARCHAR(500) NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);@@

CREATE TABLE IF NOT EXISTS place_shops (
    id BIGSERIAL PRIMARY KEY,
    place_id VARCHAR(200) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    address VARCHAR(500),
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    district VARCHAR(255),
    taluka VARCHAR(255),
    village VARCHAR(255),
    rating DOUBLE PRECISION,
    user_ratings_total INTEGER,
    category VARCHAR(80),
    last_synced_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);@@

CREATE TABLE IF NOT EXISTS feedbacks (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(255) NOT NULL,
    district VARCHAR(255) NOT NULL,
    feedback_type VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    message TEXT,
    admin_response TEXT,
    status VARCHAR(255) DEFAULT 'PENDING',
    subscribed_to_updates BOOLEAN DEFAULT FALSE,
    allow_contact BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    responded_at TIMESTAMP,
    resolved_at TIMESTAMP
);@@

CREATE TABLE IF NOT EXISTS reviews (
    id BIGSERIAL PRIMARY KEY,
    shop_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    rating INTEGER NOT NULL,
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);@@

CREATE TABLE IF NOT EXISTS cart (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);@@

CREATE TABLE IF NOT EXISTS cart_items (
    id BIGSERIAL PRIMARY KEY,
    cart_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price DOUBLE PRECISION NOT NULL,
    added_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_cart_items_cart_product UNIQUE (cart_id, product_id)
);@@

CREATE TABLE IF NOT EXISTS orders (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    shop_id BIGINT,
    total_amount DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    status VARCHAR(255) NOT NULL DEFAULT 'PENDING',
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);@@

CREATE TABLE IF NOT EXISTS order_items (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT,
    product_name VARCHAR(255) NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price DOUBLE PRECISION NOT NULL,
    total_price DOUBLE PRECISION NOT NULL
);@@

CREATE TABLE IF NOT EXISTS notifications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    type VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT,
    related_entity_id BIGINT,
    related_entity_type VARCHAR(255),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP
);@@

ALTER TABLE districts ADD COLUMN IF NOT EXISTS state_id BIGINT;@@

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS name VARCHAR(255),
    ADD COLUMN IF NOT EXISTS password VARCHAR(255),
    ADD COLUMN IF NOT EXISTS district VARCHAR(255),
    ADD COLUMN IF NOT EXISTS taluka VARCHAR(255),
    ADD COLUMN IF NOT EXISTS village VARCHAR(255),
    ADD COLUMN IF NOT EXISTS role VARCHAR(255),
    ADD COLUMN IF NOT EXISTS verified BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255),
    ADD COLUMN IF NOT EXISTS reset_token_expiry TIMESTAMP;@@

ALTER TABLE users ALTER COLUMN email TYPE VARCHAR(255);@@
ALTER TABLE users ALTER COLUMN phone TYPE VARCHAR(255);@@
ALTER TABLE users ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;@@

ALTER TABLE shops
    ADD COLUMN IF NOT EXISTS description VARCHAR(500),
    ADD COLUMN IF NOT EXISTS address VARCHAR(500),
    ADD COLUMN IF NOT EXISTS location VARCHAR(255),
    ADD COLUMN IF NOT EXISTS email VARCHAR(255),
    ADD COLUMN IF NOT EXISTS category VARCHAR(255),
    ADD COLUMN IF NOT EXISTS review_count INTEGER,
    ADD COLUMN IF NOT EXISTS verified BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT TRUE;@@

ALTER TABLE shops ALTER COLUMN name TYPE VARCHAR(255);@@
ALTER TABLE shops ALTER COLUMN phone TYPE VARCHAR(255);@@
ALTER TABLE shops ALTER COLUMN district TYPE VARCHAR(255);@@
ALTER TABLE shops ALTER COLUMN taluka TYPE VARCHAR(255);@@
ALTER TABLE shops ALTER COLUMN village TYPE VARCHAR(255);@@
ALTER TABLE shops ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;@@

ALTER TABLE products
    ADD COLUMN IF NOT EXISTS original_price DOUBLE PRECISION,
    ADD COLUMN IF NOT EXISTS quantity INTEGER DEFAULT 0,
    ADD COLUMN IF NOT EXISTS price_status VARCHAR(255) DEFAULT 'FAIR',
    ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT TRUE;@@

ALTER TABLE products ALTER COLUMN name TYPE VARCHAR(255);@@
ALTER TABLE products ALTER COLUMN category TYPE VARCHAR(255);@@
ALTER TABLE products ALTER COLUMN description TYPE VARCHAR(255);@@
ALTER TABLE products ALTER COLUMN unit TYPE VARCHAR(255);@@
ALTER TABLE products ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;@@

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM users) THEN
        INSERT INTO users (name, email, password, phone, role, verified, active, created_at)
        VALUES (
            'Migrated Shop Owner',
            'migrated.shop.owner@agroseva.local',
            '$2a$10$aMzXvBVJfhez0dZnXJSWWeSh8LsnhX0oYVCzzorroCrYWUHhgeMR2',
            '9999999999',
            'SHOPKEEPER',
            TRUE,
            TRUE,
            CURRENT_TIMESTAMP
        )
        ON CONFLICT (email) DO NOTHING;
    END IF;
END $$@@

DROP TABLE IF EXISTS migration_user_map_runtime;@@
DROP TABLE IF EXISTS migration_shop_map_runtime;@@

CREATE TABLE migration_user_map_runtime (
    old_id UUID PRIMARY KEY,
    new_id BIGINT NOT NULL
)@@

CREATE TABLE migration_shop_map_runtime (
    old_id UUID PRIMARY KEY,
    new_id BIGINT NOT NULL
)@@

DO $$
BEGIN
    IF to_regclass('public.users_legacy_uuid') IS NOT NULL THEN
        EXECUTE $sql$
            INSERT INTO users (
                name,
                email,
                password,
                phone,
                district,
                taluka,
                village,
                role,
                verified,
                active,
                created_at,
                updated_at
            )
            SELECT
                COALESCE(NULLIF(BTRIM(u.full_name), ''), split_part(lower(u.email), '@', 1)),
                lower(u.email),
                COALESCE(NULLIF(u.password_hash, ''), '$2a$10$aMzXvBVJfhez0dZnXJSWWeSh8LsnhX0oYVCzzorroCrYWUHhgeMR2'),
                COALESCE(NULLIF(BTRIM(u.phone), ''), '9999999999'),
                NULL,
                NULL,
                NULL,
                CASE
                    WHEN lower(COALESCE(u.full_name, '')) LIKE '%admin%' OR lower(u.email) LIKE 'admin@%' THEN 'ADMIN'
                    ELSE 'FARMER'
                END,
                TRUE,
                TRUE,
                COALESCE(u.created_at, CURRENT_TIMESTAMP),
                u.updated_at
            FROM users_legacy_uuid u
            WHERE NOT EXISTS (
                SELECT 1
                FROM users current_users
                WHERE lower(current_users.email) = lower(u.email)
            )
        $sql$;

        EXECUTE $sql$
            INSERT INTO migration_user_map_runtime (old_id, new_id)
            SELECT legacy.id, current_users.id
            FROM users_legacy_uuid legacy
            JOIN users current_users
              ON lower(current_users.email) = lower(legacy.email)
            ON CONFLICT (old_id) DO NOTHING
        $sql$;
    END IF;

    IF to_regclass('public.shops_legacy_uuid') IS NOT NULL THEN
        EXECUTE $sql$
            INSERT INTO shops (
                owner_id,
                name,
                description,
                address,
                location,
                phone,
                email,
                district,
                taluka,
                village,
                latitude,
                longitude,
                category,
                rating,
                review_count,
                verified,
                active,
                created_at,
                updated_at
            )
            SELECT
                COALESCE(owner_map.new_id, default_owner.id),
                COALESCE(NULLIF(BTRIM(s.name), ''), 'Unnamed Shop'),
                NULLIF(s.description, ''),
                NULLIF(s.address, ''),
                COALESCE(
                    NULLIF(s.address, ''),
                    NULLIF(BTRIM(s.village), ''),
                    NULLIF(BTRIM(s.taluka), ''),
                    NULLIF(BTRIM(s.district), ''),
                    COALESCE(NULLIF(BTRIM(s.name), ''), 'Shop')
                ),
                COALESCE(NULLIF(BTRIM(s.phone), ''), '9999999999'),
                NULL,
                COALESCE(NULLIF(BTRIM(s.district), ''), 'Unknown'),
                NULLIF(BTRIM(s.taluka), ''),
                NULLIF(BTRIM(s.village), ''),
                s.latitude,
                s.longitude,
                NULLIF(BTRIM(s.category), ''),
                COALESCE(s.rating::double precision, 0.0),
                COALESCE(s.product_count, 0),
                COALESCE(s.is_verified, FALSE),
                TRUE,
                COALESCE(s.created_at, CURRENT_TIMESTAMP),
                s.updated_at
            FROM shops_legacy_uuid s
            LEFT JOIN migration_user_map_runtime owner_map
              ON s.owner_id = owner_map.old_id
            CROSS JOIN LATERAL (
                SELECT id
                FROM users
                ORDER BY
                    CASE role
                        WHEN 'ADMIN' THEN 0
                        WHEN 'SHOPKEEPER' THEN 1
                        ELSE 2
                    END,
                    id
                LIMIT 1
            ) AS default_owner
            WHERE NOT EXISTS (
                SELECT 1
                FROM shops current_shops
                WHERE lower(current_shops.name) = lower(COALESCE(NULLIF(BTRIM(s.name), ''), 'Unnamed Shop'))
                  AND lower(current_shops.district) = lower(COALESCE(NULLIF(BTRIM(s.district), ''), 'Unknown'))
                  AND lower(COALESCE(current_shops.taluka, '')) = lower(COALESCE(NULLIF(BTRIM(s.taluka), ''), ''))
                  AND lower(COALESCE(current_shops.village, '')) = lower(COALESCE(NULLIF(BTRIM(s.village), ''), ''))
            )
        $sql$;

        EXECUTE $sql$
            INSERT INTO migration_shop_map_runtime (old_id, new_id)
            SELECT legacy.id, current_shops.id
            FROM shops_legacy_uuid legacy
            JOIN shops current_shops
              ON lower(current_shops.name) = lower(COALESCE(NULLIF(BTRIM(legacy.name), ''), 'Unnamed Shop'))
             AND lower(current_shops.district) = lower(COALESCE(NULLIF(BTRIM(legacy.district), ''), 'Unknown'))
             AND lower(COALESCE(current_shops.taluka, '')) = lower(COALESCE(NULLIF(BTRIM(legacy.taluka), ''), ''))
             AND lower(COALESCE(current_shops.village, '')) = lower(COALESCE(NULLIF(BTRIM(legacy.village), ''), ''))
            ON CONFLICT (old_id) DO NOTHING
        $sql$;
    END IF;

    IF to_regclass('public.products_legacy_uuid') IS NOT NULL THEN
        EXECUTE $sql$
            INSERT INTO products (
                shop_id,
                name,
                category,
                description,
                unit,
                price,
                original_price,
                quantity,
                price_status,
                active,
                created_at,
                updated_at
            )
            SELECT
                shop_map.new_id,
                COALESCE(NULLIF(BTRIM(p.name), ''), 'Unnamed Product'),
                COALESCE(NULLIF(BTRIM(p.category), ''), 'General'),
                NULLIF(BTRIM(p.description), ''),
                COALESCE(NULLIF(BTRIM(p.unit), ''), 'unit'),
                COALESCE(p.price, 0.0),
                p.original_price,
                COALESCE(p.stock_quantity, 0),
                CASE
                    WHEN p.original_price IS NULL OR p.original_price = p.price THEN 'FAIR'
                    WHEN p.price > p.original_price THEN 'OVERPRICED'
                    ELSE 'UNDERPRICED'
                END,
                COALESCE(p.in_stock, TRUE),
                COALESCE(p.created_at, CURRENT_TIMESTAMP),
                p.updated_at
            FROM products_legacy_uuid p
            JOIN migration_shop_map_runtime shop_map
              ON p.shop_id = shop_map.old_id
            WHERE NOT EXISTS (
                SELECT 1
                FROM products current_products
                WHERE current_products.shop_id = shop_map.new_id
                  AND lower(current_products.name) = lower(COALESCE(NULLIF(BTRIM(p.name), ''), 'Unnamed Product'))
                  AND lower(current_products.category) = lower(COALESCE(NULLIF(BTRIM(p.category), ''), 'General'))
            )
        $sql$;
    END IF;
END $$@@

DROP TABLE IF EXISTS migration_user_map_runtime;@@
DROP TABLE IF EXISTS migration_shop_map_runtime;@@

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_districts_state') THEN
        ALTER TABLE districts
            ADD CONSTRAINT fk_districts_state
            FOREIGN KEY (state_id) REFERENCES states(id) ON DELETE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_talukas_district') THEN
        ALTER TABLE talukas
            ADD CONSTRAINT fk_talukas_district
            FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_villages_taluka') THEN
        ALTER TABLE villages
            ADD CONSTRAINT fk_villages_taluka
            FOREIGN KEY (taluka_id) REFERENCES talukas(id) ON DELETE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_shops_owner') THEN
        ALTER TABLE shops
            ADD CONSTRAINT fk_shops_owner
            FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_products_shop') THEN
        ALTER TABLE products
            ADD CONSTRAINT fk_products_shop
            FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE;
    END IF;
END $$@@

CREATE INDEX IF NOT EXISTS idx_states_name ON states(name);@@
CREATE INDEX IF NOT EXISTS idx_districts_state_id ON districts(state_id);@@
CREATE INDEX IF NOT EXISTS idx_districts_name ON districts(name);@@
CREATE INDEX IF NOT EXISTS idx_districts_state_name ON districts(state_id, name);@@
CREATE INDEX IF NOT EXISTS idx_talukas_district_id ON talukas(district_id);@@
CREATE INDEX IF NOT EXISTS idx_talukas_name ON talukas(name);@@
CREATE INDEX IF NOT EXISTS idx_talukas_district_name ON talukas(district_id, name);@@
CREATE INDEX IF NOT EXISTS idx_villages_taluka_id ON villages(taluka_id);@@
CREATE INDEX IF NOT EXISTS idx_villages_name ON villages(name);@@
CREATE INDEX IF NOT EXISTS idx_villages_taluka_name ON villages(taluka_id, name);@@
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);@@
CREATE INDEX IF NOT EXISTS idx_users_name_lower ON users(lower(name));@@
CREATE INDEX IF NOT EXISTS idx_users_email_lower ON users(lower(email));@@
CREATE INDEX IF NOT EXISTS idx_users_district_lower ON users(lower(coalesce(district, '')));@@
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);@@
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);@@
CREATE INDEX IF NOT EXISTS idx_shops_owner_id ON shops(owner_id);@@
CREATE INDEX IF NOT EXISTS idx_shops_name_lower ON shops(lower(name));@@
CREATE INDEX IF NOT EXISTS idx_shops_email_lower ON shops(lower(coalesce(email, '')));@@
CREATE INDEX IF NOT EXISTS idx_shops_district ON shops(district);@@
CREATE INDEX IF NOT EXISTS idx_shops_district_lower ON shops(lower(district));@@
CREATE INDEX IF NOT EXISTS idx_shops_taluka ON shops(taluka);@@
CREATE INDEX IF NOT EXISTS idx_shops_village ON shops(village);@@
CREATE INDEX IF NOT EXISTS idx_shops_verified_created ON shops(verified, created_at DESC);@@
CREATE INDEX IF NOT EXISTS idx_shops_lat_lng ON shops(latitude, longitude);@@
CREATE INDEX IF NOT EXISTS idx_products_shop_id ON products(shop_id);@@
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);@@
CREATE INDEX IF NOT EXISTS idx_products_name_lower ON products(lower(name));@@
CREATE INDEX IF NOT EXISTS idx_products_shop_created ON products(shop_id, created_at DESC);@@
CREATE INDEX IF NOT EXISTS idx_place_shops_place_id ON place_shops(place_id);@@
CREATE INDEX IF NOT EXISTS idx_place_shops_lat_lng ON place_shops(latitude, longitude);@@
CREATE INDEX IF NOT EXISTS idx_place_shops_district ON place_shops(district);@@
CREATE INDEX IF NOT EXISTS idx_place_shops_taluka ON place_shops(taluka);@@
CREATE INDEX IF NOT EXISTS idx_place_shops_village ON place_shops(village);@@
CREATE INDEX IF NOT EXISTS idx_place_shops_category ON place_shops(category);@@
