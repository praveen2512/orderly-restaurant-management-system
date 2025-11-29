-- =====================================================
-- COMPREHENSIVE SAMPLE DATA FOR ORDERLY
-- Multiple Vendors, Stores, Kiosks, Products with Images
-- =====================================================

-- Insert 15 Vendors across different restaurant types
INSERT INTO vendors (id, name, email, phone, currency, theme_config)
VALUES 
  -- Vendor 1: North Indian
  ('11111111-1111-1111-1111-111111111111', 'Spice Symphony', 'admin@spicesymphony.com', '+91-9876543211', 'INR', 
   '{"primary_color": "#FF6B35", "secondary_color": "#F7931E", "accent_color": "#C1666B", "logo_url": "/placeholder.svg?height=80&width=80"}'),
  
  -- Vendor 2: South Indian
  ('22222222-2222-2222-2222-222222222222', 'Dosa Delight', 'admin@dosadelight.com', '+91-9876543212', 'INR',
   '{"primary_color": "#16A34A", "secondary_color": "#84CC16", "accent_color": "#059669", "logo_url": "/placeholder.svg?height=80&width=80"}'),
  
  -- Vendor 3: Chinese
  ('33333333-3333-3333-3333-333333333333', 'Dragon Wok', 'admin@dragonwok.com', '+91-9876543213', 'INR',
   '{"primary_color": "#DC2626", "secondary_color": "#FDE047", "accent_color": "#991B1B", "logo_url": "/placeholder.svg?height=80&width=80"}'),
  
  -- Vendor 4: Italian
  ('44444444-4444-4444-4444-444444444444', 'Bella Italia', 'admin@bellaitalia.com', '+91-9876543214', 'INR',
   '{"primary_color": "#059669", "secondary_color": "#DC2626", "accent_color": "#F8FAFC", "logo_url": "/placeholder.svg?height=80&width=80"}'),
  
  -- Vendor 5: Fast Food
  ('55555555-5555-5555-5555-555555555555', 'Burger Bay', 'admin@burgerbay.com', '+91-9876543215', 'INR',
   '{"primary_color": "#EAB308", "secondary_color": "#DC2626", "accent_color": "#7C3AED", "logo_url": "/placeholder.svg?height=80&width=80"}'),
  
  -- Vendor 6: Cafe
  ('66666666-6666-6666-6666-666666666666', 'Café Mocha', 'admin@cafemocha.com', '+91-9876543216', 'INR',
   '{"primary_color": "#78350F", "secondary_color": "#F59E0B", "accent_color": "#FBBF24", "logo_url": "/placeholder.svg?height=80&width=80"}'),
  
  -- Vendor 7: Pizza
  ('77777777-7777-7777-7777-777777777777', 'Pizza Paradise', 'admin@pizzaparadise.com', '+91-9876543217', 'INR',
   '{"primary_color": "#DC2626", "secondary_color": "#16A34A", "accent_color": "#FBBF24", "logo_url": "/placeholder.svg?height=80&width=80"}'),
  
  -- Vendor 8: Ice Cream
  ('88888888-8888-8888-8888-888888888888', 'Frozen Dreams', 'admin@frozendreams.com', '+91-9876543218', 'INR',
   '{"primary_color": "#EC4899", "secondary_color": "#8B5CF6", "accent_color": "#06B6D4", "logo_url": "/placeholder.svg?height=80&width=80"}'),
  
  -- Vendor 9: BBQ & Grill
  ('99999999-9999-9999-9999-999999999999', 'Grill Masters', 'admin@grillmasters.com', '+91-9876543219', 'INR',
   '{"primary_color": "#7C2D12", "secondary_color": "#EA580C", "accent_color": "#FBBF24", "logo_url": "/placeholder.svg?height=80&width=80"}'),
  
  -- Vendor 10: Seafood
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Ocean Catch', 'admin@oceancatch.com', '+91-9876543220', 'INR',
   '{"primary_color": "#0284C7", "secondary_color": "#06B6D4", "accent_color": "#F97316", "logo_url": "/placeholder.svg?height=80&width=80"}'),
  
  -- Vendor 11: Biryani House
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Hyderabadi House', 'admin@hyderabadihouse.com', '+91-9876543221', 'INR',
   '{"primary_color": "#7C2D12", "secondary_color": "#F59E0B", "accent_color": "#16A34A", "logo_url": "/placeholder.svg?height=80&width=80"}'),
  
  -- Vendor 12: Health Food
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Green Bowl', 'admin@greenbowl.com', '+91-9876543222', 'INR',
   '{"primary_color": "#16A34A", "secondary_color": "#84CC16", "accent_color": "#F97316", "logo_url": "/placeholder.svg?height=80&width=80"}'),
  
  -- Vendor 13: Bakery
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Sweet Treats Bakery', 'admin@sweettreats.com', '+91-9876543223', 'INR',
   '{"primary_color": "#DB2777", "secondary_color": "#FBBF24", "accent_color": "#8B5CF6", "logo_url": "/placeholder.svg?height=80&width=80"}'),
  
  -- Vendor 14: Street Food
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'Street Spice', 'admin@streetspice.com', '+91-9876543224', 'INR',
   '{"primary_color": "#F97316", "secondary_color": "#EAB308", "accent_color": "#DC2626", "logo_url": "/placeholder.svg?height=80&width=80"}'),
  
  -- Vendor 15: Multi-Cuisine
  ('ffffffff-ffff-ffff-ffff-ffffffffffff', 'Global Kitchen', 'admin@globalkitchen.com', '+91-9876543225', 'INR',
   '{"primary_color": "#6366F1", "secondary_color": "#EC4899", "accent_color": "#14B8A6", "logo_url": "/placeholder.svg?height=80&width=80"}')
ON CONFLICT (id) DO NOTHING;

-- Insert Stores for each Vendor (2-4 stores per vendor)
-- Vendor 1: Spice Symphony
INSERT INTO stores (id, vendor_id, name, address, city, state, postal_code, phone, email)
VALUES 
  ('11111111-1111-1111-1111-111111111101', '11111111-1111-1111-1111-111111111111', 'Spice Symphony - Koramangala', '80 Koramangala 5th Block', 'Bangalore', 'Karnataka', '560095', '+91-8011111101', 'koramangala@spicesymphony.com'),
  ('11111111-1111-1111-1111-111111111102', '11111111-1111-1111-1111-111111111111', 'Spice Symphony - Indiranagar', '100 MG Road', 'Bangalore', 'Karnataka', '560038', '+91-8011111102', 'indiranagar@spicesymphony.com'),
  ('11111111-1111-1111-1111-111111111103', '11111111-1111-1111-1111-111111111111', 'Spice Symphony - Whitefield', '45 ITPL Main Road', 'Bangalore', 'Karnataka', '560066', '+91-8011111103', 'whitefield@spicesymphony.com')
ON CONFLICT (id) DO NOTHING;

-- Vendor 2: Dosa Delight
INSERT INTO stores (id, vendor_id, name, address, city, state, postal_code, phone, email)
VALUES 
  ('22222222-2222-2222-2222-222222222201', '22222222-2222-2222-2222-222222222222', 'Dosa Delight - Jayanagar', '23 4th Block Jayanagar', 'Bangalore', 'Karnataka', '560011', '+91-8022222201', 'jayanagar@dosadelight.com'),
  ('22222222-2222-2222-2222-222222222202', '22222222-2222-2222-2222-222222222222', 'Dosa Delight - Malleshwaram', '8th Cross Malleshwaram', 'Bangalore', 'Karnataka', '560003', '+91-8022222202', 'malleshwaram@dosadelight.com')
ON CONFLICT (id) DO NOTHING;

-- Vendor 3: Dragon Wok
INSERT INTO stores (id, vendor_id, name, address, city, state, postal_code, phone, email)
VALUES 
  ('33333333-3333-3333-3333-333333333301', '33333333-3333-3333-3333-333333333333', 'Dragon Wok - HSR Layout', 'Sector 2 HSR Layout', 'Bangalore', 'Karnataka', '560102', '+91-8033333301', 'hsr@dragonwok.com'),
  ('33333333-3333-3333-3333-333333333302', '33333333-3333-3333-3333-333333333333', 'Dragon Wok - JP Nagar', 'JP Nagar 3rd Phase', 'Bangalore', 'Karnataka', '560078', '+91-8033333302', 'jpnagar@dragonwok.com'),
  ('33333333-3333-3333-3333-333333333303', '33333333-3333-3333-3333-333333333333', 'Dragon Wok - Marathahalli', 'Marathahalli Outer Ring Road', 'Bangalore', 'Karnataka', '560037', '+91-8033333303', 'marathahalli@dragonwok.com')
ON CONFLICT (id) DO NOTHING;

-- Add stores for remaining vendors (abbreviated for brevity - following same pattern)
INSERT INTO stores (id, vendor_id, name, address, city, state, postal_code, phone, email)
VALUES 
  ('44444444-4444-4444-4444-444444444401', '44444444-4444-4444-4444-444444444444', 'Bella Italia - Brigade Road', 'Brigade Road', 'Bangalore', 'Karnataka', '560001', '+91-8044444401', 'brigade@bellaitalia.com'),
  ('44444444-4444-4444-4444-444444444402', '44444444-4444-4444-4444-444444444444', 'Bella Italia - MG Road', 'MG Road', 'Bangalore', 'Karnataka', '560001', '+91-8044444402', 'mgroad@bellaitalia.com'),
  
  ('55555555-5555-5555-5555-555555555501', '55555555-5555-5555-5555-555555555555', 'Burger Bay - Electronic City', 'Electronic City Phase 1', 'Bangalore', 'Karnataka', '560100', '+91-8055555501', 'ecity@burgerbay.com'),
  ('55555555-5555-5555-5555-555555555502', '55555555-5555-5555-5555-555555555555', 'Burger Bay - Bellandur', 'Bellandur Main Road', 'Bangalore', 'Karnataka', '560103', '+91-8055555502', 'bellandur@burgerbay.com'),
  
  ('66666666-6666-6666-6666-666666666601', '66666666-6666-6666-6666-666666666666', 'Café Mocha - Church Street', 'Church Street', 'Bangalore', 'Karnataka', '560001', '+91-8066666601', 'church@cafemocha.com'),
  ('66666666-6666-6666-6666-666666666602', '66666666-6666-6666-6666-666666666666', 'Café Mocha - Lavelle Road', 'Lavelle Road', 'Bangalore', 'Karnataka', '560001', '+91-8066666602', 'lavelle@cafemocha.com')
ON CONFLICT (id) DO NOTHING;

-- Insert Kiosks (3-5 per store, showing pattern for first store)
INSERT INTO kiosks (store_id, name, location, kiosk_type, device_id)
VALUES 
  -- Spice Symphony - Koramangala
  ('11111111-1111-1111-1111-111111111101', 'Entrance Kiosk 1', 'Main Entrance', 'self_service', 'SS-KOR-K01'),
  ('11111111-1111-1111-1111-111111111101', 'Entrance Kiosk 2', 'Main Entrance', 'self_service', 'SS-KOR-K02'),
  ('11111111-1111-1111-1111-111111111101', 'Admin Terminal', 'Cashier Counter', 'admin', 'SS-KOR-ADM'),
  ('11111111-1111-1111-1111-111111111101', 'Kitchen Display 1', 'Main Kitchen', 'kitchen', 'SS-KOR-KIT1'),
  ('11111111-1111-1111-1111-111111111101', 'Kitchen Display 2', 'Beverage Station', 'kitchen', 'SS-KOR-KIT2'),
  
  -- Spice Symphony - Indiranagar
  ('11111111-1111-1111-1111-111111111102', 'Entrance Kiosk', 'Main Entrance', 'self_service', 'SS-IND-K01'),
  ('11111111-1111-1111-1111-111111111102', 'Admin Terminal', 'Cashier Counter', 'admin', 'SS-IND-ADM'),
  ('11111111-1111-1111-1111-111111111102', 'Kitchen Display', 'Kitchen', 'kitchen', 'SS-IND-KIT'),
  
  -- Dosa Delight - Jayanagar
  ('22222222-2222-2222-2222-222222222201', 'Self-Service Kiosk', 'Entrance', 'self_service', 'DD-JAY-K01'),
  ('22222222-2222-2222-2222-222222222201', 'Billing Counter', 'Counter', 'admin', 'DD-JAY-ADM'),
  ('22222222-2222-2222-2222-222222222201', 'Kitchen Screen', 'Kitchen', 'kitchen', 'DD-JAY-KIT')
ON CONFLICT (device_id) DO NOTHING;

-- Insert Categories with Images
INSERT INTO categories (vendor_id, name, description, display_order, image_url)
VALUES 
  -- Spice Symphony Categories
  ('11111111-1111-1111-1111-111111111111', 'Appetizers', 'Start your meal with delicious starters', 1, '/placeholder.svg?height=200&width=400'),
  ('11111111-1111-1111-1111-111111111111', 'Main Course', 'Rich and flavorful main dishes', 2, '/placeholder.svg?height=200&width=400'),
  ('11111111-1111-1111-1111-111111111111', 'Biryani & Rice', 'Aromatic rice specialties', 3, '/placeholder.svg?height=200&width=400'),
  ('11111111-1111-1111-1111-111111111111', 'Breads', 'Freshly baked Indian breads', 4, '/placeholder.svg?height=200&width=400'),
  ('11111111-1111-1111-1111-111111111111', 'Desserts', 'Traditional Indian sweets', 5, '/placeholder.svg?height=200&width=400'),
  ('11111111-1111-1111-1111-111111111111', 'Beverages', 'Refreshing drinks', 6, '/placeholder.svg?height=200&width=400'),
  
  -- Dosa Delight Categories
  ('22222222-2222-2222-2222-222222222222', 'Dosas', 'Crispy South Indian crepes', 1, '/placeholder.svg?height=200&width=400'),
  ('22222222-2222-2222-2222-222222222222', 'Idli & Vada', 'Steamed and fried delicacies', 2, '/placeholder.svg?height=200&width=400'),
  ('22222222-2222-2222-2222-222222222222', 'Uttapam', 'South Indian pancakes', 3, '/placeholder.svg?height=200&width=400'),
  ('22222222-2222-2222-2222-222222222222', 'Filter Coffee', 'Authentic South Indian coffee', 4, '/placeholder.svg?height=200&width=400'),
  
  -- Dragon Wok Categories
  ('33333333-3333-3333-3333-333333333333', 'Soups', 'Hot and sour Chinese soups', 1, '/placeholder.svg?height=200&width=400'),
  ('33333333-3333-3333-3333-333333333333', 'Starters', 'Crispy and spicy appetizers', 2, '/placeholder.svg?height=200&width=400'),
  ('33333333-3333-3333-3333-333333333333', 'Noodles', 'Wok-tossed noodle dishes', 3, '/placeholder.svg?height=200&width=400'),
  ('33333333-3333-3333-3333-333333333333', 'Fried Rice', 'Flavorful fried rice varieties', 4, '/placeholder.svg?height=200&width=400'),
  ('33333333-3333-3333-3333-333333333333', 'Main Course', 'Chinese gravies and stir-fries', 5, '/placeholder.svg?height=200&width=400'),
  
  -- Bella Italia Categories
  ('44444444-4444-4444-4444-444444444444', 'Pizzas', 'Wood-fired Italian pizzas', 1, '/placeholder.svg?height=200&width=400'),
  ('44444444-4444-4444-4444-444444444444', 'Pasta', 'Fresh homemade pasta', 2, '/placeholder.svg?height=200&width=400'),
  ('44444444-4444-4444-4444-444444444444', 'Salads', 'Fresh Italian salads', 3, '/placeholder.svg?height=200&width=400'),
  ('44444444-4444-4444-4444-444444444444', 'Desserts', 'Classic Italian desserts', 4, '/placeholder.svg?height=200&width=400'),
  
  -- Burger Bay Categories
  ('55555555-5555-5555-5555-555555555555', 'Burgers', 'Juicy gourmet burgers', 1, '/placeholder.svg?height=200&width=400'),
  ('55555555-5555-5555-5555-555555555555', 'Fries & Sides', 'Crispy sides', 2, '/placeholder.svg?height=200&width=400'),
  ('55555555-5555-5555-5555-555555555555', 'Shakes', 'Thick milkshakes', 3, '/placeholder.svg?height=200&width=400'),
  
  -- Café Mocha Categories
  ('66666666-6666-6666-6666-666666666666', 'Coffee', 'Specialty coffee drinks', 1, '/placeholder.svg?height=200&width=400'),
  ('66666666-6666-6666-6666-666666666666', 'Pastries', 'Fresh baked pastries', 2, '/placeholder.svg?height=200&width=400'),
  ('66666666-6666-6666-6666-666666666666', 'Sandwiches', 'Gourmet sandwiches', 3, '/placeholder.svg?height=200&width=400')
ON CONFLICT DO NOTHING;

-- Insert Products with Images (showing comprehensive examples for Spice Symphony)
INSERT INTO products (vendor_id, category_id, name, description, base_price, image_url, is_vegetarian, spice_level, prep_time_minutes, is_featured, tags)
SELECT 
  '11111111-1111-1111-1111-111111111111',
  c.id,
  p.name,
  p.description,
  p.base_price,
  p.image_url,
  p.is_vegetarian,
  p.spice_level,
  p.prep_time_minutes,
  p.is_featured,
  p.tags
FROM categories c
CROSS JOIN LATERAL (
  VALUES 
    ('Paneer Tikka', 'Cottage cheese marinated in spices and grilled to perfection', 299.00, '/placeholder.svg?height=300&width=300', true, 'medium', 15, true, ARRAY['popular', 'chef-special']),
    ('Chicken 65', 'Spicy fried chicken with curry leaves and green chilies', 349.00, '/placeholder.svg?height=300&width=300', false, 'hot', 20, true, ARRAY['popular', 'spicy']),
    ('Veg Spring Rolls', 'Crispy rolls with vegetable filling and sweet chili sauce', 199.00, '/placeholder.svg?height=300&width=300', true, 'mild', 12, false, ARRAY['starter']),
    ('Fish Amritsari', 'Batter-fried fish with tangy spices', 399.00, '/placeholder.svg?height=300&width=300', false, 'medium', 18, true, ARRAY['seafood', 'popular']),
    ('Mushroom Tikka', 'Grilled mushrooms in tandoori marinade', 279.00, '/placeholder.svg?height=300&width=300', true, 'mild', 15, false, ARRAY['vegetarian']),
    ('Chicken Malai Tikka', 'Creamy chicken kebabs with cashew paste', 369.00, '/placeholder.svg?height=300&width=300', false, 'mild', 20, true, ARRAY['chef-special'])
) AS p(name, description, base_price, image_url, is_vegetarian, spice_level, prep_time_minutes, is_featured, tags)
WHERE c.name = 'Appetizers' AND c.vendor_id = '11111111-1111-1111-1111-111111111111'
ON CONFLICT DO NOTHING;

INSERT INTO products (vendor_id, category_id, name, description, base_price, image_url, is_vegetarian, spice_level, prep_time_minutes, is_featured, tags)
SELECT 
  '11111111-1111-1111-1111-111111111111',
  c.id,
  p.name,
  p.description,
  p.base_price,
  p.image_url,
  p.is_vegetarian,
  p.spice_level,
  p.prep_time_minutes,
  p.is_featured,
  p.tags
FROM categories c
CROSS JOIN LATERAL (
  VALUES 
    ('Butter Chicken', 'Tender chicken in rich tomato and butter gravy', 449.00, '/placeholder.svg?height=300&width=300', false, 'mild', 25, true, ARRAY['popular', 'chef-special', 'bestseller']),
    ('Palak Paneer', 'Cottage cheese in creamy spinach gravy', 379.00, '/placeholder.svg?height=300&width=300', true, 'mild', 20, true, ARRAY['popular', 'vegetarian']),
    ('Dal Makhani', 'Slow-cooked black lentils with butter and cream', 299.00, '/placeholder.svg?height=300&width=300', true, 'mild', 30, true, ARRAY['vegetarian', 'comfort-food']),
    ('Chicken Tikka Masala', 'Grilled chicken in spiced tomato gravy', 469.00, '/placeholder.svg?height=300&width=300', false, 'medium', 25, true, ARRAY['popular', 'bestseller']),
    ('Kadai Paneer', 'Cottage cheese with bell peppers in spicy gravy', 389.00, '/placeholder.svg?height=300&width=300', true, 'medium', 20, false, ARRAY['vegetarian']),
    ('Rogan Josh', 'Kashmiri lamb curry with aromatic spices', 549.00, '/placeholder.svg?height=300&width=300', false, 'medium', 35, true, ARRAY['premium', 'chef-special']),
    ('Chana Masala', 'Chickpeas in tangy tomato and onion gravy', 279.00, '/placeholder.svg?height=300&width=300', true, 'medium', 20, false, ARRAY['vegetarian', 'vegan-option']),
    ('Fish Curry', 'Fresh fish in coconut-based curry', 499.00, '/placeholder.svg?height=300&width=300', false, 'hot', 25, false, ARRAY['seafood'])
) AS p(name, description, base_price, image_url, is_vegetarian, spice_level, prep_time_minutes, is_featured, tags)
WHERE c.name = 'Main Course' AND c.vendor_id = '11111111-1111-1111-1111-111111111111'
ON CONFLICT DO NOTHING;

INSERT INTO products (vendor_id, category_id, name, description, base_price, image_url, is_vegetarian, spice_level, prep_time_minutes, is_featured, tags)
SELECT 
  '11111111-1111-1111-1111-111111111111',
  c.id,
  p.name,
  p.description,
  p.base_price,
  p.image_url,
  p.is_vegetarian,
  p.spice_level,
  p.prep_time_minutes,
  p.is_featured,
  p.tags
FROM categories c
CROSS JOIN LATERAL (
  VALUES 
    ('Hyderabadi Chicken Biryani', 'Aromatic basmati rice layered with spiced chicken', 399.00, '/placeholder.svg?height=300&width=300', false, 'medium', 35, true, ARRAY['popular', 'bestseller', 'signature']),
    ('Vegetable Dum Biryani', 'Fragrant rice with seasonal vegetables and herbs', 329.00, '/placeholder.svg?height=300&width=300', true, 'mild', 30, true, ARRAY['popular', 'vegetarian']),
    ('Mutton Biryani', 'Tender mutton pieces in aromatic rice', 499.00, '/placeholder.svg?height=300&width=300', false, 'medium', 40, true, ARRAY['premium', 'signature']),
    ('Paneer Biryani', 'Cottage cheese in flavorful basmati rice', 349.00, '/placeholder.svg?height=300&width=300', true, 'mild', 30, false, ARRAY['vegetarian']),
    ('Jeera Rice', 'Basmati rice tempered with cumin seeds', 189.00, '/placeholder.svg?height=300&width=300', true, 'none', 15, false, ARRAY['vegetarian', 'simple']),
    ('Egg Biryani', 'Boiled eggs in spiced rice', 299.00, '/placeholder.svg?height=300&width=300', false, 'mild', 25, false, ARRAY['egg'])
) AS p(name, description, base_price, image_url, is_vegetarian, spice_level, prep_time_minutes, is_featured, tags)
WHERE c.name = 'Biryani & Rice' AND c.vendor_id = '11111111-1111-1111-1111-111111111111'
ON CONFLICT DO NOTHING;

INSERT INTO products (vendor_id, category_id, name, description, base_price, image_url, is_vegetarian, spice_level, prep_time_minutes, is_featured, tags)
SELECT 
  '11111111-1111-1111-1111-111111111111',
  c.id,
  p.name,
  p.description,
  p.base_price,
  p.image_url,
  p.is_vegetarian,
  p.spice_level,
  p.prep_time_minutes,
  p.is_featured,
  p.tags
FROM categories c
CROSS JOIN LATERAL (
  VALUES 
    ('Butter Naan', 'Soft leavened bread brushed with butter', 69.00, '/placeholder.svg?height=300&width=300', true, 'none', 10, true, ARRAY['popular', 'vegetarian']),
    ('Garlic Naan', 'Naan topped with fresh garlic and coriander', 89.00, '/placeholder.svg?height=300&width=300', true, 'none', 10, true, ARRAY['popular', 'vegetarian']),
    ('Tandoori Roti', 'Whole wheat flatbread from tandoor', 49.00, '/placeholder.svg?height=300&width=300', true, 'none', 8, false, ARRAY['vegetarian', 'healthy']),
    ('Cheese Naan', 'Naan stuffed with mozzarella cheese', 129.00, '/placeholder.svg?height=300&width=300', true, 'none', 12, true, ARRAY['vegetarian', 'indulgent']),
    ('Laccha Paratha', 'Multi-layered crispy flatbread', 79.00, '/placeholder.svg?height=300&width=300', true, 'none', 12, false, ARRAY['vegetarian']),
    ('Missi Roti', 'Spiced gram flour flatbread', 59.00, '/placeholder.svg?height=300&width=300', true, 'mild', 10, false, ARRAY['vegetarian'])
) AS p(name, description, base_price, image_url, is_vegetarian, spice_level, prep_time_minutes, is_featured, tags)
WHERE c.name = 'Breads' AND c.vendor_id = '11111111-1111-1111-1111-111111111111'
ON CONFLICT DO NOTHING;

INSERT INTO products (vendor_id, category_id, name, description, base_price, image_url, is_vegetarian, spice_level, prep_time_minutes, is_featured, tags)
SELECT 
  '11111111-1111-1111-1111-111111111111',
  c.id,
  p.name,
  p.description,
  p.base_price,
  p.image_url,
  p.is_vegetarian,
  p.spice_level,
  p.prep_time_minutes,
  p.is_featured,
  p.tags
FROM categories c
CROSS JOIN LATERAL (
  VALUES 
    ('Gulab Jamun (2 pcs)', 'Soft milk solids in cardamom-scented syrup', 129.00, '/placeholder.svg?height=300&width=300', true, 'none', 5, true, ARRAY['popular', 'vegetarian', 'sweet']),
    ('Rasgulla (3 pcs)', 'Spongy cottage cheese balls in sugar syrup', 119.00, '/placeholder.svg?height=300&width=300', true, 'none', 5, false, ARRAY['vegetarian', 'sweet']),
    ('Kulfi Falooda', 'Traditional ice cream with vermicelli and rose syrup', 149.00, '/placeholder.svg?height=300&width=300', true, 'none', 3, true, ARRAY['popular', 'vegetarian', 'cold']),
    ('Gajar Halwa', 'Carrot pudding with nuts and ghee', 139.00, '/placeholder.svg?height=300&width=300', true, 'none', 10, true, ARRAY['vegetarian', 'warm', 'seasonal']),
    ('Ras Malai (2 pcs)', 'Cottage cheese dumplings in sweetened milk', 159.00, '/placeholder.svg?height=300&width=300', true, 'none', 5, false, ARRAY['vegetarian', 'premium'])
) AS p(name, description, base_price, image_url, is_vegetarian, spice_level, prep_time_minutes, is_featured, tags)
WHERE c.name = 'Desserts' AND c.vendor_id = '11111111-1111-1111-1111-111111111111'
ON CONFLICT DO NOTHING;

INSERT INTO products (vendor_id, category_id, name, description, base_price, image_url, is_vegetarian, spice_level, prep_time_minutes, is_featured, tags)
SELECT 
  '11111111-1111-1111-1111-111111111111',
  c.id,
  p.name,
  p.description,
  p.base_price,
  p.image_url,
  p.is_vegetarian,
  p.spice_level,
  p.prep_time_minutes,
  p.is_featured,
  p.tags
FROM categories c
CROSS JOIN LATERAL (
  VALUES 
    ('Mango Lassi', 'Creamy yogurt drink with fresh mango pulp', 119.00, '/placeholder.svg?height=300&width=300', true, 'none', 5, true, ARRAY['popular', 'vegetarian', 'cold', 'refreshing']),
    ('Masala Chaas', 'Spiced buttermilk with herbs', 69.00, '/placeholder.svg?height=300&width=300', true, 'mild', 5, false, ARRAY['vegetarian', 'refreshing']),
    ('Fresh Lime Soda (Sweet/Salt)', 'Zesty lime with soda water', 79.00, '/placeholder.svg?height=300&width=300', true, 'none', 3, false, ARRAY['vegetarian', 'refreshing']),
    ('Masala Chai', 'Traditional spiced Indian tea', 49.00, '/placeholder.svg?height=300&width=300', true, 'none', 5, false, ARRAY['vegetarian', 'hot']),
    ('Sweet Lassi', 'Sweetened yogurt drink', 99.00, '/placeholder.svg?height=300&width=300', true, 'none', 5, false, ARRAY['vegetarian', 'cold']),
    ('Coca Cola / Pepsi', 'Chilled soft drinks', 59.00, '/placeholder.svg?height=300&width=300', true, 'none', 1, false, ARRAY['cold']),
    ('Mineral Water', 'Packaged drinking water', 39.00, '/placeholder.svg?height=300&width=300', true, 'none', 1, false, ARRAY['essential'])
) AS p(name, description, base_price, image_url, is_vegetarian, spice_level, prep_time_minutes, is_featured, tags)
WHERE c.name = 'Beverages' AND c.vendor_id = '11111111-1111-1111-1111-111111111111'
ON CONFLICT DO NOTHING;

-- Products for Dosa Delight (Abbreviated examples)
INSERT INTO products (vendor_id, category_id, name, description, base_price, image_url, is_vegetarian, spice_level, prep_time_minutes, is_featured, tags)
SELECT 
  '22222222-2222-2222-2222-222222222222',
  c.id,
  p.name,
  p.description,
  p.base_price,
  p.image_url,
  p.is_vegetarian,
  p.spice_level,
  p.prep_time_minutes,
  p.is_featured,
  p.tags
FROM categories c
CROSS JOIN LATERAL (
  VALUES 
    ('Masala Dosa', 'Crispy rice crepe with spiced potato filling', 129.00, '/placeholder.svg?height=300&width=300', true, 'mild', 15, true, ARRAY['popular', 'vegetarian', 'signature']),
    ('Plain Dosa', 'Classic crispy rice crepe', 99.00, '/placeholder.svg?height=300&width=300', true, 'none', 12, false, ARRAY['vegetarian', 'simple']),
    ('Mysore Masala Dosa', 'Spicy red chutney dosa with potato filling', 149.00, '/placeholder.svg?height=300&width=300', true, 'hot', 15, true, ARRAY['popular', 'vegetarian', 'spicy']),
    ('Rava Masala Dosa', 'Semolina crepe with potato filling', 139.00, '/placeholder.svg?height=300&width=300', true, 'mild', 15, true, ARRAY['vegetarian', 'crispy']),
    ('Paneer Dosa', 'Dosa filled with spiced cottage cheese', 159.00, '/placeholder.svg?height=300&width=300', true, 'mild', 15, false, ARRAY['vegetarian', 'cheese']),
    ('Set Dosa (3 pcs)', 'Soft and fluffy mini dosas', 119.00, '/placeholder.svg?height=300&width=300', true, 'mild', 12, false, ARRAY['vegetarian'])
) AS p(name, description, base_price, image_url, is_vegetarian, spice_level, prep_time_minutes, is_featured, tags)
WHERE c.name = 'Dosas' AND c.vendor_id = '22222222-2222-2222-2222-222222222222'
ON CONFLICT DO NOTHING;

-- Products for Dragon Wok (Abbreviated examples)
INSERT INTO products (vendor_id, category_id, name, description, base_price, image_url, is_vegetarian, spice_level, prep_time_minutes, is_featured, tags)
SELECT 
  '33333333-3333-3333-3333-333333333333',
  c.id,
  p.name,
  p.description,
  p.base_price,
  p.image_url,
  p.is_vegetarian,
  p.spice_level,
  p.prep_time_minutes,
  p.is_featured,
  p.tags
FROM categories c
CROSS JOIN LATERAL (
  VALUES 
    ('Veg Hakka Noodles', 'Stir-fried noodles with vegetables', 199.00, '/placeholder.svg?height=300&width=300', true, 'mild', 15, true, ARRAY['popular', 'vegetarian']),
    ('Chicken Hakka Noodles', 'Noodles tossed with chicken and vegetables', 249.00, '/placeholder.svg?height=300&width=300', false, 'mild', 18, true, ARRAY['popular', 'bestseller']),
    ('Schezwan Noodles', 'Spicy noodles in schezwan sauce', 229.00, '/placeholder.svg?height=300&width=300', true, 'hot', 15, true, ARRAY['spicy', 'vegetarian']),
    ('Singapore Noodles', 'Curry-flavored rice noodles', 259.00, '/placeholder.svg?height=300&width=300', false, 'medium', 18, false, ARRAY['signature'])
) AS p(name, description, base_price, image_url, is_vegetarian, spice_level, prep_time_minutes, is_featured, tags)
WHERE c.name = 'Noodles' AND c.vendor_id = '33333333-3333-3333-3333-333333333333'
ON CONFLICT DO NOTHING;

-- Insert Addons with categories
INSERT INTO addons (vendor_id, name, description, price, addon_type)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'Extra Cheese', 'Additional cheese topping', 49.00, 'topping'),
  ('11111111-1111-1111-1111-111111111111', 'Extra Spicy', 'Make it extra spicy', 0.00, 'customization'),
  ('11111111-1111-1111-1111-111111111111', 'Less Oil', 'Prepare with less oil', 0.00, 'customization'),
  ('11111111-1111-1111-1111-111111111111', 'Raita (Yogurt Dip)', 'Cooling yogurt side dish', 69.00, 'side'),
  ('11111111-1111-1111-1111-111111111111', 'Extra Gravy', 'Additional curry gravy', 59.00, 'extra'),
  ('11111111-1111-1111-1111-111111111111', 'Papad (2 pcs)', 'Crispy lentil wafers', 39.00, 'side'),
  ('11111111-1111-1111-1111-111111111111', 'Onion Salad', 'Sliced onions with lemon', 29.00, 'side'),
  ('11111111-1111-1111-1111-111111111111', 'Green Chutney', 'Spicy mint coriander chutney', 19.00, 'side'),
  
  ('22222222-2222-2222-2222-222222222222', 'Extra Sambar', 'Additional lentil soup', 29.00, 'extra'),
  ('22222222-2222-2222-2222-222222222222', 'Extra Chutney', 'Coconut chutney', 19.00, 'side'),
  ('22222222-2222-2222-2222-222222222222', 'Ghee Roast', 'Roast with extra ghee', 20.00, 'customization'),
  
  ('33333333-3333-3333-3333-333333333333', 'Extra Sauce', 'Additional sauce', 29.00, 'extra'),
  ('33333333-3333-3333-3333-333333333333', 'Extra Vegetables', 'More vegetables', 39.00, 'extra'),
  ('33333333-3333-3333-3333-333333333333', 'Less Spicy', 'Reduce spice level', 0.00, 'customization')
ON CONFLICT DO NOTHING;

-- Initialize Inventory for all products
INSERT INTO inventory (store_id, product_id, current_stock, min_stock_threshold)
SELECT 
  s.id,
  p.id,
  FLOOR(RANDOM() * 50 + 50)::INTEGER, -- Random stock between 50-100
  20
FROM stores s
JOIN products p ON p.vendor_id = s.vendor_id
ON CONFLICT (store_id, product_id) DO NOTHING;

-- Insert Sample Orders (showing pattern for recent orders)
INSERT INTO orders (store_id, kiosk_id, order_type, customer_name, customer_phone, table_id, status, subtotal, tax_amount, discount_amount, tip_amount, total_amount)
SELECT 
  '11111111-1111-1111-1111-111111111101',
  (SELECT id FROM kiosks WHERE device_id = 'SS-KOR-K01' LIMIT 1),
  'dine_in',
  CASE (random() * 4)::int
    WHEN 0 THEN 'Rajesh Kumar'
    WHEN 1 THEN 'Priya Sharma'
    WHEN 2 THEN 'Amit Patel'
    WHEN 3 THEN 'Sneha Reddy'
    ELSE 'Vikram Singh'
  END,
  '+91-98765' || LPAD((10000 + (random() * 89999)::int)::text, 5, '0'),
  (SELECT id FROM tables WHERE store_id = '11111111-1111-1111-1111-111111111101' ORDER BY RANDOM() LIMIT 1),
  CASE (random() * 4)::int
    WHEN 0 THEN 'pending'
    WHEN 1 THEN 'preparing'
    WHEN 2 THEN 'ready'
    ELSE 'completed'
  END,
  (random() * 1000 + 500)::numeric(10,2),
  (random() * 100 + 50)::numeric(10,2),
  0.00,
  (random() * 50)::numeric(10,2),
  (random() * 1150 + 550)::numeric(10,2)
FROM generate_series(1, 20);

-- Insert Tables for all stores
INSERT INTO tables (store_id, table_number, capacity, status)
SELECT 
  s.id,
  'T' || gs,
  CASE (random() * 3)::int
    WHEN 0 THEN 2
    WHEN 1 THEN 4
    ELSE 6
  END,
  'available'
FROM stores s
CROSS JOIN generate_series(1, 10) gs
ON CONFLICT (store_id, table_number) DO NOTHING;
