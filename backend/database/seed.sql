-- ============================================================
-- Demo data for the portfolio. Run AFTER schema.sql:
--   mysql -u root -p ecommerce_db < database/seed.sql
--
-- Demo logins (password for both: Demo12345)
--   admin@example.com     (admin)
--   customer@example.com  (customer)
--
-- IMPORTANT: delete these two users before using the site for real.
-- ============================================================

USE ecommerce_db;

INSERT INTO
    users (name, email, password, role)
VALUES (
        'Demo Admin',
        'admin@example.com',
        '$2b$12$.IwlehWVUq6/2DlYNON8oekH/mIdEfgCD8cHuBok0dW9gO2nU4DmS',
        'admin'
    ),
    (
        'Demo Customer',
        'customer@example.com',
        '$2b$12$.IwlehWVUq6/2DlYNON8oekH/mIdEfgCD8cHuBok0dW9gO2nU4DmS',
        'customer'
    );

INSERT INTO
    categories (name, description)
VALUES (
        'Electronics',
        'Phones, accessories and smart devices'
    ),
    (
        'Home & Kitchen',
        'Everything for your home'
    ),
    (
        'Travel',
        'Bags and gear for your trip'
    );

INSERT INTO
    products (
        category_id,
        name,
        description,
        price,
        stock
    )
VALUES (
        1,
        'Wireless Earbuds',
        'Bluetooth earbuds with a charging case and 20 hours of battery.',
        1899.00,
        40
    ),
    (
        1,
        'Smart Hub',
        'Control your lights and plugs from one small device.',
        3000.00,
        25
    ),
    (
        2,
        'Stainless Steel Cookware Set',
        'Five-piece set for everyday cooking.',
        3699.00,
        15
    ),
    (
        2,
        'Ceramic Mug Set',
        'Set of four mugs that are safe for the dishwasher.',
        650.00,
        3
    ),
    (
        3,
        'Cabin Luggage',
        'Light hard-shell suitcase with four spinner wheels.',
        5799.00,
        12
    ),
    (
        3,
        'Travel Backpack 25L',
        'Water-resistant backpack with a laptop pocket.',
        1599.00,
        0
    );