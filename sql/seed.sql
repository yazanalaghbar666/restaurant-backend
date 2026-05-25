-- Seed data (use with schema.sql)
USE kitchendash;

INSERT INTO Users (id, name, email, phone, password_hash, role, address, loyalty_points, created_at, updated_at)
VALUES
('11111111-1111-1111-1111-111111111111','Admin','admin@kitchendash.com','', '$2b$10$uQ8Eo0xIPrO7UoX3m9xw0eJrR0s1y8l7pQz2Yb2n3cH2sK5o6D8mS', 'Admin','',0, NOW(), NOW()),
('22222222-2222-2222-2222-222222222222','Customer','customer@kitchendash.com','', '$2b$10$uQ8Eo0xIPrO7UoX3m9xw0eJrR0s1y8l7pQz2Yb2n3cH2sK5o6D8mS', 'Customer','',0, NOW(), NOW());

INSERT INTO MenuCategories (id, name, description, created_at, updated_at)
VALUES ('33333333-3333-3333-3333-333333333333','Burgers','Fresh burgers', NOW(), NOW());

INSERT INTO MenuItems (id, name, description, base_price, is_available, MenuCategoryId, created_at, updated_at)
VALUES ('44444444-4444-4444-4444-444444444444','Classic Burger','Beef patty', 5.99, 1, '33333333-3333-3333-3333-333333333333', NOW(), NOW());

INSERT INTO MenuVariants (id, name, price, MenuItemId, created_at, updated_at)
VALUES ('55555555-5555-5555-5555-555555555555','Single',5.99,'44444444-4444-4444-4444-444444444444', NOW(), NOW()),
       ('66666666-6666-6666-6666-666666666666','Double',7.99,'44444444-4444-4444-4444-444444444444', NOW(), NOW());

INSERT INTO MenuAddons (id, name, price, MenuItemId, created_at, updated_at)
VALUES ('77777777-7777-7777-7777-777777777777','Cheese',0.99,'44444444-4444-4444-4444-444444444444', NOW(), NOW()),
       ('88888888-8888-8888-8888-888888888888','Bacon',1.49,'44444444-4444-4444-4444-444444444444', NOW(), NOW());

INSERT INTO Inventories (id, stock, MenuItemId, created_at, updated_at)
VALUES ('99999999-9999-9999-9999-999999999999', 50, '44444444-4444-4444-4444-444444444444', NOW(), NOW());

INSERT INTO Coupons (id, code, type, value, min_order_amount, is_active, expires_at, created_at, updated_at)
VALUES ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','WELCOME10','PERCENT',10,10,1, NULL, NOW(), NOW());
