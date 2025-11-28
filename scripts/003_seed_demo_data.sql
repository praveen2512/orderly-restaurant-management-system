-- =====================================================
-- DEMO DATA FOR DEVELOPMENT
-- =====================================================

-- Insert demo vendor
INSERT INTO vendors (id, name, email, phone, currency, theme_config)
VALUES (
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  'Spice Garden Restaurants',
  'admin@spicegarden.com',
  '+91-9876543210',
  'INR',
  '{"primary_color": "#FF6B35", "secondary_color": "#004E89", "accent_color": "#F7931E", "logo_url": null}'
) ON CONFLICT (id) DO NOTHING;

-- Insert demo store
INSERT INTO stores (id, vendor_id, name, address, city, state, postal_code, phone, email)
VALUES (
  'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  'Spice Garden - Indiranagar',
  '100 MG Road',
  'Bangalore',
  'Karnataka',
  '560038',
  '+91-8012345678',
  'indiranagar@spicegarden.com'
) ON CONFLICT (id) DO NOTHING;

-- Insert demo kiosks
INSERT INTO kiosks (store_id, name, location, kiosk_type, device_id)
VALUES 
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Kiosk 1', 'Entrance', 'self_service', 'KIOSK-001'),
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Admin Terminal', 'Cashier Counter', 'admin', 'ADMIN-001'),
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Kitchen Display', 'Kitchen', 'kitchen', 'KITCHEN-001')
ON CONFLICT (device_id) DO NOTHING;

-- Insert demo tables
INSERT INTO tables (store_id, table_number, capacity, status)
VALUES 
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'T1', 4, 'available'),
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'T2', 2, 'available'),
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'T3', 6, 'available'),
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'T4', 4, 'available'),
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'T5', 2, 'available')
ON CONFLICT (store_id, table_number) DO NOTHING;

-- Insert categories
INSERT INTO categories (vendor_id, name, description, display_order)
VALUES 
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Starters', 'Delicious appetizers to start your meal', 1),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Main Course', 'Hearty main dishes', 2),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Biryani & Rice', 'Aromatic rice dishes', 3),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Breads', 'Fresh baked Indian breads', 4),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Desserts', 'Sweet treats to end your meal', 5),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Beverages', 'Refreshing drinks', 6)
ON CONFLICT DO NOTHING;

-- Insert products (sample items)
INSERT INTO products (vendor_id, category_id, name, description, base_price, is_vegetarian, spice_level, prep_time_minutes, is_featured)
SELECT 
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  c.id,
  p.name,
  p.description,
  p.base_price,
  p.is_vegetarian,
  p.spice_level,
  p.prep_time_minutes,
  p.is_featured
FROM categories c
CROSS JOIN LATERAL (
  VALUES 
    -- Starters
    ('Paneer Tikka', 'Grilled cottage cheese with Indian spices', 280.00, true, 'medium', 15, true),
    ('Chicken 65', 'Spicy fried chicken appetizer', 320.00, false, 'hot', 20, true),
    ('Vegetable Spring Rolls', 'Crispy rolls with vegetable filling', 180.00, true, 'mild', 12, false),
    ('Fish Fingers', 'Crispy fried fish strips', 350.00, false, 'mild', 15, false)
) AS p(name, description, base_price, is_vegetarian, spice_level, prep_time_minutes, is_featured)
WHERE c.name = 'Starters'
ON CONFLICT DO NOTHING;

INSERT INTO products (vendor_id, category_id, name, description, base_price, is_vegetarian, spice_level, prep_time_minutes, is_featured)
SELECT 
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  c.id,
  p.name,
  p.description,
  p.base_price,
  p.is_vegetarian,
  p.spice_level,
  p.prep_time_minutes,
  p.is_featured
FROM categories c
CROSS JOIN LATERAL (
  VALUES 
    -- Main Course
    ('Butter Chicken', 'Creamy tomato-based chicken curry', 420.00, false, 'mild', 25, true),
    ('Palak Paneer', 'Cottage cheese in spinach gravy', 360.00, true, 'mild', 20, true),
    ('Dal Makhani', 'Creamy black lentils', 280.00, true, 'mild', 30, false),
    ('Chicken Tikka Masala', 'Grilled chicken in spiced gravy', 440.00, false, 'medium', 25, true)
) AS p(name, description, base_price, is_vegetarian, spice_level, prep_time_minutes, is_featured)
WHERE c.name = 'Main Course'
ON CONFLICT DO NOTHING;

INSERT INTO products (vendor_id, category_id, name, description, base_price, is_vegetarian, spice_level, prep_time_minutes, is_featured)
SELECT 
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  c.id,
  p.name,
  p.description,
  p.base_price,
  p.is_vegetarian,
  p.spice_level,
  p.prep_time_minutes,
  p.is_featured
FROM categories c
CROSS JOIN LATERAL (
  VALUES 
    -- Biryani & Rice
    ('Hyderabadi Chicken Biryani', 'Aromatic basmati rice with tender chicken', 380.00, false, 'medium', 35, true),
    ('Vegetable Biryani', 'Fragrant rice with mixed vegetables', 320.00, true, 'mild', 30, true),
    ('Jeera Rice', 'Cumin flavored basmati rice', 180.00, true, 'none', 15, false)
) AS p(name, description, base_price, is_vegetarian, spice_level, prep_time_minutes, is_featured)
WHERE c.name = 'Biryani & Rice'
ON CONFLICT DO NOTHING;

INSERT INTO products (vendor_id, category_id, name, description, base_price, is_vegetarian, spice_level, prep_time_minutes, is_featured)
SELECT 
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  c.id,
  p.name,
  p.description,
  p.base_price,
  p.is_vegetarian,
  p.spice_level,
  p.prep_time_minutes,
  p.is_featured
FROM categories c
CROSS JOIN LATERAL (
  VALUES 
    -- Breads
    ('Butter Naan', 'Soft leavened bread with butter', 60.00, true, 'none', 10, true),
    ('Garlic Naan', 'Naan topped with garlic', 80.00, true, 'none', 10, true),
    ('Tandoori Roti', 'Whole wheat flatbread', 40.00, true, 'none', 8, false),
    ('Cheese Naan', 'Naan stuffed with cheese', 120.00, true, 'none', 12, false)
) AS p(name, description, base_price, is_vegetarian, spice_level, prep_time_minutes, is_featured)
WHERE c.name = 'Breads'
ON CONFLICT DO NOTHING;

INSERT INTO products (vendor_id, category_id, name, description, base_price, is_vegetarian, spice_level, prep_time_minutes, is_featured)
SELECT 
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  c.id,
  p.name,
  p.description,
  p.base_price,
  p.is_vegetarian,
  p.spice_level,
  p.prep_time_minutes,
  p.is_featured
FROM categories c
CROSS JOIN LATERAL (
  VALUES 
    -- Desserts
    ('Gulab Jamun', 'Sweet milk solids in sugar syrup', 120.00, true, 'none', 5, true),
    ('Rasgulla', 'Spongy cottage cheese balls in syrup', 100.00, true, 'none', 5, false),
    ('Kulfi', 'Traditional Indian ice cream', 80.00, true, 'none', 2, false)
) AS p(name, description, base_price, is_vegetarian, spice_level, prep_time_minutes, is_featured)
WHERE c.name = 'Desserts'
ON CONFLICT DO NOTHING;

INSERT INTO products (vendor_id, category_id, name, description, base_price, is_vegetarian, spice_level, prep_time_minutes, is_featured)
SELECT 
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  c.id,
  p.name,
  p.description,
  p.base_price,
  p.is_vegetarian,
  p.spice_level,
  p.prep_time_minutes,
  p.is_featured
FROM categories c
CROSS JOIN LATERAL (
  VALUES 
    -- Beverages
    ('Mango Lassi', 'Refreshing yogurt-based mango drink', 100.00, true, 'none', 5, true),
    ('Masala Chai', 'Spiced Indian tea', 40.00, true, 'none', 5, false),
    ('Fresh Lime Soda', 'Zesty lime with soda', 60.00, true, 'none', 3, false),
    ('Coca Cola', 'Chilled soft drink', 50.00, true, 'none', 1, false)
) AS p(name, description, base_price, is_vegetarian, spice_level, prep_time_minutes, is_featured)
WHERE c.name = 'Beverages'
ON CONFLICT DO NOTHING;

-- Insert addons
INSERT INTO addons (vendor_id, name, description, price, addon_type)
VALUES 
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Extra Cheese', 'Additional cheese topping', 40.00, 'topping'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Extra Spicy', 'Make it extra spicy', 0.00, 'customization'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Less Oil', 'Prepare with less oil', 0.00, 'customization'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Raita', 'Yogurt side dish', 60.00, 'side'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Extra Gravy', 'Additional curry gravy', 50.00, 'extra'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Papad', 'Crispy lentil wafer', 30.00, 'side')
ON CONFLICT DO NOTHING;

-- Initialize inventory for demo store
INSERT INTO inventory (store_id, product_id, current_stock, min_stock_threshold)
SELECT 
  'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  p.id,
  100,
  20
FROM products p
WHERE p.vendor_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
ON CONFLICT (store_id, product_id) DO NOTHING;
