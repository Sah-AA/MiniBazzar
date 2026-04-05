-- CREATE TABLE products (
--   id        SERIAL PRIMARY KEY,
--   name      VARCHAR(255) NOT NULL,
--   price     NUMERIC(10, 2) NOT NULL,
--   image     TEXT,
--   stock     INTEGER DEFAULT 0,
--   created_at TIMESTAMP DEFAULT NOW()
-- );

-- CREATE TABLE orders (
--   id          SERIAL PRIMARY KEY,
--   customer_name VARCHAR(255) NOT NULL,
--   total_price NUMERIC(10, 2) NOT NULL,
--   status      VARCHAR(50) DEFAULT 'pending',
--   created_at  TIMESTAMP DEFAULT NOW()
-- );


-- CREATE TABLE order_items (
--   id          SERIAL PRIMARY KEY,
--   order_id    INTEGER REFERENCES orders(id) ON DELETE CASCADE,
--   product_id  INTEGER REFERENCES products(id) ON DELETE CASCADE,
--   quantity    INTEGER NOT NULL,
--   price       NUMERIC(10, 2) NOT NULL
-- );

-- CREATE TABLE receipts (
--   id           SERIAL PRIMARY KEY,
--   order_id     INTEGER REFERENCES orders(id) ON DELETE CASCADE,
--   receipt_code VARCHAR(100) UNIQUE NOT NULL,
--   generated_at TIMESTAMP DEFAULT NOW()
-- );

-- select * from products;

-- INSERT INTO products (name, price, image, stock) VALUES
-- ('Wireless Headphones', 1299.00, NULL, 50),
-- ('Mechanical Keyboard', 2499.00, NULL, 30),
-- ('USB-C Hub', 899.00, NULL, 75),
-- ('Webcam HD 1080p', 1799.00, NULL, 40),
-- ('Mouse Pad XL', 399.00, NULL, 100),
-- ('Laptop Stand', 1199.00, NULL, 60),
-- ('Bluetooth Speaker', 1599.00, NULL, 45),
-- ('LED Desk Lamp', 699.00, NULL, 80),
-- ('Mechanical Mouse', 999.00, NULL, 55),
-- ('Monitor 24 inch', 8999.00, NULL, 20),
-- ('Portable SSD 1TB', 3499.00, NULL, 35),
-- ('Noise Cancelling Earbuds', 2199.00, NULL, 65),
-- ('RGB Keyboard', 1899.00, NULL, 40),
-- ('Laptop Bag 15 inch', 799.00, NULL, 90),
-- ('Smart Watch', 4999.00, NULL, 25),
-- ('Phone Stand', 299.00, NULL, 120),
-- ('Cable Management Box', 499.00, NULL, 70),
-- ('Mini Projector', 6999.00, NULL, 15),
-- ('Drawing Tablet', 3999.00, NULL, 28),
-- ('Cooling Pad Laptop', 849.00, NULL, 55);


-- Alter table orders Remove column userName , add column userEmail Text, add column userAddress Text;


-- select * from orders
-- ALTER TABLE orders
-- DROP COLUMN userName,
-- DROP COLUMN userEmail ,
-- DROP COLUMN userAddress ,
-- ALTER TABLE ordersw

-- select * from orders;

-- ALTER TABLE order_items
-- DROP COLUMN quantity


-- SHOW max_connections;
-- SELECT 
--   max_conn,
--   used_conn,
--   reserved_conn,
--   max_conn - used_conn - reserved_conn AS available
-- FROM (
--   SELECT 
--     setting::int AS max_conn FROM pg_settings WHERE name='max_connections'
-- ) t1,
-- (
--   SELECT count(*) AS used_conn FROM pg_stat_activity
-- ) t2,
-- (
--   SELECT setting::int AS reserved_conn FROM pg_settings WHERE name='superuser_reserved_connections'
-- ) t3;

