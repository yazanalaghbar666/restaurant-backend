-- KitchenDash Full MySQL Schema with sample data
CREATE DATABASE IF NOT EXISTS kitchendash CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE kitchendash;

-- USERS
CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  phone VARCHAR(30),
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('Customer','Rider','Kitchen','Manager','Admin') NOT NULL DEFAULT 'Customer',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_users_role (role),
  INDEX idx_users_email (email)
) ENGINE=InnoDB;

-- ADDRESSES
CREATE TABLE IF NOT EXISTS addresses (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  label VARCHAR(60),
  line1 VARCHAR(255) NOT NULL,
  line2 VARCHAR(255),
  city VARCHAR(100),
  state VARCHAR(100),
  postal_code VARCHAR(20),
  lat DECIMAL(10,6),
  lng DECIMAL(10,6),
  is_default TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_addresses_user FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_addresses_user (user_id)
) ENGINE=InnoDB;

-- CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(255),
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_categories_active (is_active)
) ENGINE=InnoDB;

-- ITEMS
CREATE TABLE IF NOT EXISTS items (
  id CHAR(36) PRIMARY KEY,
  category_id CHAR(36) NOT NULL,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(500),
  base_price DECIMAL(10,2) NOT NULL,
  is_available TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_items_category FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX idx_items_category (category_id),
  INDEX idx_items_available (is_available)
) ENGINE=InnoDB;

-- ITEM VARIANTS
CREATE TABLE IF NOT EXISTS item_variants (
  id CHAR(36) PRIMARY KEY,
  item_id CHAR(36) NOT NULL,
  name VARCHAR(120) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_variants_item FOREIGN KEY (item_id) REFERENCES items(id),
  INDEX idx_variants_item (item_id)
) ENGINE=InnoDB;

-- ITEM ADDONS
CREATE TABLE IF NOT EXISTS item_addons (
  id CHAR(36) PRIMARY KEY,
  item_id CHAR(36) NOT NULL,
  name VARCHAR(120) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_addons_item FOREIGN KEY (item_id) REFERENCES items(id),
  INDEX idx_addons_item (item_id)
) ENGINE=InnoDB;

-- CART
CREATE TABLE IF NOT EXISTS cart (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_cart_user (user_id)
) ENGINE=InnoDB;

-- CART ITEMS
CREATE TABLE IF NOT EXISTS cart_items (
  id CHAR(36) PRIMARY KEY,
  cart_id CHAR(36) NOT NULL,
  item_id CHAR(36) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  variant_name VARCHAR(120),
  addon_names VARCHAR(500),
  unit_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  notes VARCHAR(255),
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_cartitems_cart FOREIGN KEY (cart_id) REFERENCES cart(id),
  CONSTRAINT fk_cartitems_item FOREIGN KEY (item_id) REFERENCES items(id),
  INDEX idx_cartitems_cart (cart_id),
  INDEX idx_cartitems_item (item_id)
) ENGINE=InnoDB;

-- ORDERS
CREATE TABLE IF NOT EXISTS orders (
  id CHAR(36) PRIMARY KEY,
  order_number VARCHAR(20) NOT NULL UNIQUE,
  user_id CHAR(36) NOT NULL,
  address_id CHAR(36),
  status ENUM('NEW','CONFIRMED','PREPARING','READY','DISPATCHED','DELIVERED','CANCELLED') NOT NULL DEFAULT 'NEW',
  subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
  discount DECIMAL(10,2) NOT NULL DEFAULT 0,
  tax DECIMAL(10,2) NOT NULL DEFAULT 0,
  packing_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  coupon_id CHAR(36),
  delivery_address VARCHAR(255),
  notes VARCHAR(255),
  rider_id CHAR(36),
  ready_flag TINYINT(1) NOT NULL DEFAULT 0,
  prep_started_at DATETIME NULL,
  prep_completed_at DATETIME NULL,
  dispatched_at DATETIME NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_orders_address FOREIGN KEY (address_id) REFERENCES addresses(id),
  CONSTRAINT fk_orders_coupon FOREIGN KEY (coupon_id) REFERENCES coupons(id),
  CONSTRAINT fk_orders_rider FOREIGN KEY (rider_id) REFERENCES users(id),
  INDEX idx_orders_user (user_id),
  INDEX idx_orders_status (status),
  INDEX idx_orders_rider (rider_id)
) ENGINE=InnoDB;

-- ORDER ITEMS
CREATE TABLE IF NOT EXISTS order_items (
  id CHAR(36) PRIMARY KEY,
  order_id CHAR(36) NOT NULL,
  item_id CHAR(36) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  price DECIMAL(10,2) NOT NULL,
  variant_name VARCHAR(120),
  addon_names VARCHAR(500),
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_orderitems_order FOREIGN KEY (order_id) REFERENCES orders(id),
  CONSTRAINT fk_orderitems_item FOREIGN KEY (item_id) REFERENCES items(id),
  INDEX idx_orderitems_order (order_id),
  INDEX idx_orderitems_item (item_id)
) ENGINE=InnoDB;

-- ORDER TRACKING (TIMELINE)
CREATE TABLE IF NOT EXISTS order_tracking (
  id CHAR(36) PRIMARY KEY,
  order_id CHAR(36) NOT NULL,
  status ENUM('NEW','CONFIRMED','PREPARING','READY','DISPATCHED','DELIVERED','CANCELLED') NOT NULL,
  note VARCHAR(255),
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_tracking_order FOREIGN KEY (order_id) REFERENCES orders(id),
  INDEX idx_tracking_order (order_id),
  INDEX idx_tracking_status (status)
) ENGINE=InnoDB;

-- RIDER ASSIGNMENTS
CREATE TABLE IF NOT EXISTS rider_assignments (
  id CHAR(36) PRIMARY KEY,
  order_id CHAR(36) NOT NULL,
  rider_id CHAR(36) NOT NULL,
  status ENUM('ASSIGNED','ACCEPTED','PICKED_UP','DELIVERED') NOT NULL DEFAULT 'ASSIGNED',
  current_lat DECIMAL(10,6),
  current_lng DECIMAL(10,6),
  accepted_at DATETIME NULL,
  delivered_at DATETIME NULL,
  cash_collected DECIMAL(10,2) NULL,
  cash_reconciled_at DATETIME NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_riderassignment_order FOREIGN KEY (order_id) REFERENCES orders(id),
  CONSTRAINT fk_riderassignment_rider FOREIGN KEY (rider_id) REFERENCES users(id),
  INDEX idx_riderassignment_order (order_id),
  INDEX idx_riderassignment_rider (rider_id)
) ENGINE=InnoDB;

-- PAYMENTS
CREATE TABLE IF NOT EXISTS payments (
  id CHAR(36) PRIMARY KEY,
  order_id CHAR(36) NOT NULL,
  method VARCHAR(50) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  status ENUM('INITIATED','PAID','FAILED') NOT NULL DEFAULT 'INITIATED',
  transaction_ref VARCHAR(100),
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(id),
  INDEX idx_payments_order (order_id)
) ENGINE=InnoDB;

-- INVENTORY (INGREDIENTS)
CREATE TABLE IF NOT EXISTS inventory (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  unit VARCHAR(20) NOT NULL,
  current_stock DECIMAL(10,2) NOT NULL DEFAULT 0,
  reorder_level DECIMAL(10,2) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_inventory_name (name)
) ENGINE=InnoDB;

-- ITEM INGREDIENTS (RECIPE)
CREATE TABLE IF NOT EXISTS item_ingredients (
  id CHAR(36) PRIMARY KEY,
  item_id CHAR(36) NOT NULL,
  inventory_id CHAR(36) NOT NULL,
  quantity DECIMAL(10,2) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_itemingredients_item FOREIGN KEY (item_id) REFERENCES items(id),
  CONSTRAINT fk_itemingredients_inventory FOREIGN KEY (inventory_id) REFERENCES inventory(id),
  INDEX idx_itemingredients_item (item_id),
  INDEX idx_itemingredients_inventory (inventory_id)
) ENGINE=InnoDB;

-- STOCK MOVEMENTS
CREATE TABLE IF NOT EXISTS stock_movements (
  id CHAR(36) PRIMARY KEY,
  inventory_id CHAR(36) NOT NULL,
  order_id CHAR(36),
  movement_type ENUM('IN','OUT','ADJUSTMENT') NOT NULL,
  quantity DECIMAL(10,2) NOT NULL,
  note VARCHAR(255),
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_stock_inventory FOREIGN KEY (inventory_id) REFERENCES inventory(id),
  CONSTRAINT fk_stock_order FOREIGN KEY (order_id) REFERENCES orders(id),
  INDEX idx_stock_inventory (inventory_id),
  INDEX idx_stock_order (order_id)
) ENGINE=InnoDB;

-- COUPONS
CREATE TABLE IF NOT EXISTS coupons (
  id CHAR(36) PRIMARY KEY,
  code VARCHAR(30) NOT NULL UNIQUE,
  type ENUM('PERCENT','FLAT') NOT NULL,
  value DECIMAL(10,2) NOT NULL,
  min_order_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  expires_at DATETIME NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  INDEX idx_coupons_active (is_active),
  INDEX idx_coupons_code (code)
) ENGINE=InnoDB;

-- LOYALTY POINTS
CREATE TABLE IF NOT EXISTS loyalty_points (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  order_id CHAR(36),
  points INT NOT NULL,
  type ENUM('EARN','REDEEM') NOT NULL,
  note VARCHAR(255),
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_loyalty_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_loyalty_order FOREIGN KEY (order_id) REFERENCES orders(id),
  INDEX idx_loyalty_user (user_id),
  INDEX idx_loyalty_order (order_id)
) ENGINE=InnoDB;

-- REVIEWS
CREATE TABLE IF NOT EXISTS reviews (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  item_id CHAR(36) NOT NULL,
  rating INT NOT NULL,
  comment VARCHAR(500),
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_reviews_item FOREIGN KEY (item_id) REFERENCES items(id),
  INDEX idx_reviews_item (item_id)
) ENGINE=InnoDB;

-- SAMPLE DATA
INSERT INTO users (id, name, email, phone, password_hash, role, is_active, created_at, updated_at)
VALUES
('11111111-1111-1111-1111-111111111111','Admin','admin@kitchendash.com','', '$2b$10$uQ8Eo0xIPrO7UoX3m9xw0eJrR0s1y8l7pQz2Yb2n3cH2sK5o6D8mS', 'Admin',1, NOW(), NOW()),
('22222222-2222-2222-2222-222222222222','Rider','rider@kitchendash.com','', '$2b$10$uQ8Eo0xIPrO7UoX3m9xw0eJrR0s1y8l7pQz2Yb2n3cH2sK5o6D8mS', 'Rider',1, NOW(), NOW()),
('33333333-3333-3333-3333-333333333333','Customer','customer@kitchendash.com','', '$2b$10$uQ8Eo0xIPrO7UoX3m9xw0eJrR0s1y8l7pQz2Yb2n3cH2sK5o6D8mS', 'Customer',1, NOW(), NOW());

INSERT INTO addresses (id, user_id, label, line1, city, state, postal_code, is_default, created_at, updated_at)
VALUES ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','33333333-3333-3333-3333-333333333333','Home','221B Baker St','London','LDN','NW1',1, NOW(), NOW());

INSERT INTO categories (id, name, description, is_active, created_at, updated_at)
VALUES ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb','Burgers','Fresh burgers',1, NOW(), NOW());

INSERT INTO items (id, category_id, name, description, base_price, is_available, created_at, updated_at)
VALUES ('cccccccc-cccc-cccc-cccc-cccccccccccc','bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb','Classic Burger','Beef patty',5.99,1, NOW(), NOW());

INSERT INTO item_variants (id, item_id, name, price, is_active, created_at, updated_at)
VALUES ('dddddddd-dddd-dddd-dddd-dddddddddddd','cccccccc-cccc-cccc-cccc-cccccccccccc','Single',5.99,1, NOW(), NOW()),
       ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee','cccccccc-cccc-cccc-cccc-cccccccccccc','Double',7.99,1, NOW(), NOW());

INSERT INTO item_addons (id, item_id, name, price, is_active, created_at, updated_at)
VALUES ('ffffffff-ffff-ffff-ffff-ffffffffffff','cccccccc-cccc-cccc-cccc-cccccccccccc','Cheese',0.99,1, NOW(), NOW());

INSERT INTO coupons (id, code, type, value, min_order_amount, is_active, created_at, updated_at)
VALUES ('99999999-9999-9999-9999-999999999999','WELCOME10','PERCENT',10,10,1, NOW(), NOW());

INSERT INTO inventory (id, name, unit, current_stock, reorder_level, created_at, updated_at)
VALUES ('abababab-abab-abab-abab-abababababab','Beef Patty','pcs',100,20, NOW(), NOW());

INSERT INTO item_ingredients (id, item_id, inventory_id, quantity, created_at, updated_at)
VALUES ('bcbcbcbc-bcbc-bcbc-bcbc-bcbcbcbcbcbc','cccccccc-cccc-cccc-cccc-cccccccccccc','abababab-abab-abab-abab-abababababab',1, NOW(), NOW());

INSERT INTO orders (id, order_number, user_id, address_id, status, subtotal, discount, tax, total, coupon_id, delivery_address, rider_id, created_at, updated_at)
VALUES ('cdcdcdcd-cdcd-cdcd-cdcd-cdcdcdcdcdcd','KD100001','33333333-3333-3333-3333-333333333333','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','CONFIRMED',5.99,0,0.30,0.50,6.79,'99999999-9999-9999-9999-999999999999','221B Baker St','22222222-2222-2222-2222-222222222222', NOW(), NOW());

INSERT INTO order_items (id, order_id, item_id, quantity, price, variant_name, addon_names, created_at, updated_at)
VALUES ('edededed-eded-eded-eded-edededededed','cdcdcdcd-cdcd-cdcd-cdcd-cdcdcdcdcdcd','cccccccc-cccc-cccc-cccc-cccccccccccc',1,5.99,'Single','Cheese', NOW(), NOW());

INSERT INTO order_tracking (id, order_id, status, note, created_at, updated_at)
VALUES ('f1f1f1f1-f1f1-f1f1-f1f1-f1f1f1f1f1f1','cdcdcdcd-cdcd-cdcd-cdcd-cdcdcdcdcdcd','CONFIRMED','Payment received', NOW(), NOW());

INSERT INTO payments (id, order_id, method, amount, status, transaction_ref, created_at, updated_at)
VALUES ('f2f2f2f2-f2f2-f2f2-f2f2-f2f2f2f2f2f2','cdcdcdcd-cdcd-cdcd-cdcd-cdcdcdcdcdcd','MOCK',6.29,'PAID','MOCK-123', NOW(), NOW());

INSERT INTO stock_movements (id, inventory_id, order_id, movement_type, quantity, note, created_at, updated_at)
VALUES ('f3f3f3f3-f3f3-f3f3-f3f3-f3f3f3f3f3f3','abababab-abab-abab-abab-abababababab','cdcdcdcd-cdcd-cdcd-cdcd-cdcdcdcdcdcd','OUT',1,'Order KD100001', NOW(), NOW());

INSERT INTO loyalty_points (id, user_id, order_id, points, type, note, created_at, updated_at)
VALUES ('f4f4f4f4-f4f4-f4f4-f4f4-f4f4f4f4f4f4','33333333-3333-3333-3333-333333333333','cdcdcdcd-cdcd-cdcd-cdcd-cdcdcdcdcdcd',6,'EARN','Order KD100001', NOW(), NOW());

INSERT INTO reviews (id, user_id, item_id, rating, comment, created_at, updated_at)
VALUES ('f5f5f5f5-f5f5-f5f5-f5f5-f5f5f5f5f5f5','33333333-3333-3333-3333-333333333333','cccccccc-cccc-cccc-cccc-cccccccccccc',5,'Great burger!', NOW(), NOW());
