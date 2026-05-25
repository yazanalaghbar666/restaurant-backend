-- KitchenDash MySQL Schema
CREATE DATABASE IF NOT EXISTS kitchendash CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE kitchendash;

CREATE TABLE IF NOT EXISTS Users (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  phone VARCHAR(30),
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('Customer','Rider','Kitchen','Manager','Admin') NOT NULL DEFAULT 'Customer',
  address VARCHAR(255),
  loyalty_points INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS MenuCategories (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(255),
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS MenuItems (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(500),
  base_price DECIMAL(10,2) NOT NULL,
  is_available TINYINT(1) NOT NULL DEFAULT 1,
  MenuCategoryId CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_menuitem_category FOREIGN KEY (MenuCategoryId) REFERENCES MenuCategories(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS MenuVariants (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  MenuItemId CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_variant_item FOREIGN KEY (MenuItemId) REFERENCES MenuItems(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS MenuAddons (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  MenuItemId CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_addon_item FOREIGN KEY (MenuItemId) REFERENCES MenuItems(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Inventories (
  id CHAR(36) PRIMARY KEY,
  stock INT NOT NULL DEFAULT 0,
  MenuItemId CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_inventory_item FOREIGN KEY (MenuItemId) REFERENCES MenuItems(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Carts (
  id CHAR(36) PRIMARY KEY,
  UserId CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_cart_user FOREIGN KEY (UserId) REFERENCES Users(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS CartItems (
  id CHAR(36) PRIMARY KEY,
  quantity INT NOT NULL DEFAULT 1,
  notes VARCHAR(255),
  variant_name VARCHAR(120),
  addon_names VARCHAR(500),
  unit_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  CartId CHAR(36) NOT NULL,
  MenuItemId CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_cartitem_cart FOREIGN KEY (CartId) REFERENCES Carts(id),
  CONSTRAINT fk_cartitem_item FOREIGN KEY (MenuItemId) REFERENCES MenuItems(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Coupons (
  id CHAR(36) PRIMARY KEY,
  code VARCHAR(30) NOT NULL UNIQUE,
  type ENUM('PERCENT','FLAT') NOT NULL,
  value DECIMAL(10,2) NOT NULL,
  min_order_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  expires_at DATETIME NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Orders (
  id CHAR(36) PRIMARY KEY,
  order_number VARCHAR(20) NOT NULL UNIQUE,
  status ENUM('NEW','CONFIRMED','PREPARING','READY','DISPATCHED','DELIVERED','CANCELLED') NOT NULL DEFAULT 'NEW',
  subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
  discount DECIMAL(10,2) NOT NULL DEFAULT 0,
  tax DECIMAL(10,2) NOT NULL DEFAULT 0,
  packing_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  delivery_address VARCHAR(255),
  notes VARCHAR(255),
  ready_flag TINYINT(1) NOT NULL DEFAULT 0,
  prep_started_at DATETIME NULL,
  prep_completed_at DATETIME NULL,
  dispatched_at DATETIME NULL,
  UserId CHAR(36) NOT NULL,
  CouponId CHAR(36) NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_order_user FOREIGN KEY (UserId) REFERENCES Users(id),
  CONSTRAINT fk_order_coupon FOREIGN KEY (CouponId) REFERENCES Coupons(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS OrderItems (
  id CHAR(36) PRIMARY KEY,
  quantity INT NOT NULL DEFAULT 1,
  price DECIMAL(10,2) NOT NULL,
  variant_name VARCHAR(120),
  addon_names VARCHAR(500),
  OrderId CHAR(36) NOT NULL,
  MenuItemId CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_orderitem_order FOREIGN KEY (OrderId) REFERENCES Orders(id),
  CONSTRAINT fk_orderitem_item FOREIGN KEY (MenuItemId) REFERENCES MenuItems(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS OrderStatusTimelines (
  id CHAR(36) PRIMARY KEY,
  status ENUM('NEW','CONFIRMED','PREPARING','READY','DISPATCHED','DELIVERED','CANCELLED') NOT NULL,
  note VARCHAR(255),
  OrderId CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_timeline_order FOREIGN KEY (OrderId) REFERENCES Orders(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Payments (
  id CHAR(36) PRIMARY KEY,
  method VARCHAR(50) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  status ENUM('INITIATED','PAID','FAILED') NOT NULL DEFAULT 'INITIATED',
  transaction_ref VARCHAR(100),
  OrderId CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_payment_order FOREIGN KEY (OrderId) REFERENCES Orders(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS RiderAssignments (
  id CHAR(36) PRIMARY KEY,
  status ENUM('ASSIGNED','PICKED_UP','DELIVERED') NOT NULL DEFAULT 'ASSIGNED',
  current_lat DECIMAL(10,6),
  current_lng DECIMAL(10,6),
  OrderId CHAR(36) NULL,
  riderId CHAR(36) NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_riderassignment_order FOREIGN KEY (OrderId) REFERENCES Orders(id),
  CONSTRAINT fk_riderassignment_rider FOREIGN KEY (riderId) REFERENCES Users(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Reviews (
  id CHAR(36) PRIMARY KEY,
  rating INT NOT NULL,
  comment VARCHAR(500),
  UserId CHAR(36) NOT NULL,
  MenuItemId CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,
  CONSTRAINT fk_review_user FOREIGN KEY (UserId) REFERENCES Users(id),
  CONSTRAINT fk_review_item FOREIGN KEY (MenuItemId) REFERENCES MenuItems(id)
) ENGINE=InnoDB;
