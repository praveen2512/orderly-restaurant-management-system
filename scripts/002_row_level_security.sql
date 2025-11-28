-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE kiosks ENABLE ROW LEVEL SECURITY;
ALTER TABLE tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE combos ENABLE ROW LEVEL SECURITY;
ALTER TABLE combo_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_item_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE split_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_sales_summary ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE kitchen_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- HELPER FUNCTION: Get User's Vendor ID
-- =====================================================

CREATE OR REPLACE FUNCTION get_user_vendor_id()
RETURNS UUID AS $$
BEGIN
  RETURN (
    SELECT vendor_id 
    FROM user_roles 
    WHERE user_id = auth.uid() 
    LIMIT 1
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- HELPER FUNCTION: Get User's Store IDs
-- =====================================================

CREATE OR REPLACE FUNCTION get_user_store_ids()
RETURNS UUID[] AS $$
BEGIN
  RETURN ARRAY(
    SELECT store_id 
    FROM user_roles 
    WHERE user_id = auth.uid() AND store_id IS NOT NULL
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- HELPER FUNCTION: Check if user has role
-- =====================================================

CREATE OR REPLACE FUNCTION user_has_role(required_role TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM user_roles 
    WHERE user_id = auth.uid() 
    AND role = required_role 
    AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- USER PROFILES POLICIES
-- =====================================================

CREATE POLICY "Users can view their own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- =====================================================
-- USER ROLES POLICIES
-- =====================================================

CREATE POLICY "Users can view their own roles"
  ON user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Vendor admins can manage roles"
  ON user_roles FOR ALL
  USING (
    vendor_id = get_user_vendor_id() 
    AND user_has_role('vendor_admin')
  );

-- =====================================================
-- VENDORS POLICIES
-- =====================================================

CREATE POLICY "Vendor admins can view their vendor"
  ON vendors FOR SELECT
  USING (id = get_user_vendor_id());

CREATE POLICY "Vendor admins can update their vendor"
  ON vendors FOR UPDATE
  USING (id = get_user_vendor_id() AND user_has_role('vendor_admin'));

-- =====================================================
-- STORES POLICIES
-- =====================================================

CREATE POLICY "Users can view stores in their vendor"
  ON stores FOR SELECT
  USING (vendor_id = get_user_vendor_id());

CREATE POLICY "Vendor admins can manage stores"
  ON stores FOR ALL
  USING (vendor_id = get_user_vendor_id() AND user_has_role('vendor_admin'));

-- =====================================================
-- KIOSKS POLICIES
-- =====================================================

CREATE POLICY "Users can view kiosks in their stores"
  ON kiosks FOR SELECT
  USING (store_id = ANY(get_user_store_ids()));

CREATE POLICY "Store managers can manage kiosks"
  ON kiosks FOR ALL
  USING (
    store_id = ANY(get_user_store_ids()) 
    AND (user_has_role('store_manager') OR user_has_role('vendor_admin'))
  );

-- =====================================================
-- TABLES POLICIES
-- =====================================================

CREATE POLICY "Users can view tables in their stores"
  ON tables FOR SELECT
  USING (store_id = ANY(get_user_store_ids()));

CREATE POLICY "Store managers can manage tables"
  ON tables FOR ALL
  USING (
    store_id = ANY(get_user_store_ids()) 
    AND (user_has_role('store_manager') OR user_has_role('vendor_admin'))
  );

-- =====================================================
-- CATEGORIES POLICIES
-- =====================================================

CREATE POLICY "Users can view categories in their vendor"
  ON categories FOR SELECT
  USING (vendor_id = get_user_vendor_id());

CREATE POLICY "Vendor admins can manage categories"
  ON categories FOR ALL
  USING (vendor_id = get_user_vendor_id() AND user_has_role('vendor_admin'));

-- =====================================================
-- PRODUCTS POLICIES
-- =====================================================

CREATE POLICY "Users can view products in their vendor"
  ON products FOR SELECT
  USING (vendor_id = get_user_vendor_id());

CREATE POLICY "Vendor admins can manage products"
  ON products FOR ALL
  USING (vendor_id = get_user_vendor_id() AND user_has_role('vendor_admin'));

-- =====================================================
-- ADDONS POLICIES
-- =====================================================

CREATE POLICY "Users can view addons in their vendor"
  ON addons FOR SELECT
  USING (vendor_id = get_user_vendor_id());

CREATE POLICY "Vendor admins can manage addons"
  ON addons FOR ALL
  USING (vendor_id = get_user_vendor_id() AND user_has_role('vendor_admin'));

-- =====================================================
-- PRODUCT ADDONS POLICIES
-- =====================================================

CREATE POLICY "Users can view product addons"
  ON product_addons FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM products 
      WHERE products.id = product_addons.product_id 
      AND products.vendor_id = get_user_vendor_id()
    )
  );

CREATE POLICY "Vendor admins can manage product addons"
  ON product_addons FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM products 
      WHERE products.id = product_addons.product_id 
      AND products.vendor_id = get_user_vendor_id()
    ) 
    AND user_has_role('vendor_admin')
  );

-- =====================================================
-- COMBOS POLICIES
-- =====================================================

CREATE POLICY "Users can view combos in their vendor"
  ON combos FOR SELECT
  USING (vendor_id = get_user_vendor_id());

CREATE POLICY "Vendor admins can manage combos"
  ON combos FOR ALL
  USING (vendor_id = get_user_vendor_id() AND user_has_role('vendor_admin'));

-- =====================================================
-- COMBO ITEMS POLICIES
-- =====================================================

CREATE POLICY "Users can view combo items"
  ON combo_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM combos 
      WHERE combos.id = combo_items.combo_id 
      AND combos.vendor_id = get_user_vendor_id()
    )
  );

CREATE POLICY "Vendor admins can manage combo items"
  ON combo_items FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM combos 
      WHERE combos.id = combo_items.combo_id 
      AND combos.vendor_id = get_user_vendor_id()
    ) 
    AND user_has_role('vendor_admin')
  );

-- =====================================================
-- INVENTORY POLICIES
-- =====================================================

CREATE POLICY "Users can view inventory in their stores"
  ON inventory FOR SELECT
  USING (store_id = ANY(get_user_store_ids()));

CREATE POLICY "Store managers can manage inventory"
  ON inventory FOR ALL
  USING (
    store_id = ANY(get_user_store_ids()) 
    AND (user_has_role('store_manager') OR user_has_role('vendor_admin'))
  );

-- =====================================================
-- SUPPLIERS POLICIES
-- =====================================================

CREATE POLICY "Users can view suppliers in their vendor"
  ON suppliers FOR SELECT
  USING (vendor_id = get_user_vendor_id());

CREATE POLICY "Vendor admins can manage suppliers"
  ON suppliers FOR ALL
  USING (vendor_id = get_user_vendor_id() AND user_has_role('vendor_admin'));

-- =====================================================
-- INVENTORY TRANSACTIONS POLICIES
-- =====================================================

CREATE POLICY "Users can view inventory transactions"
  ON inventory_transactions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM inventory 
      WHERE inventory.id = inventory_transactions.inventory_id 
      AND inventory.store_id = ANY(get_user_store_ids())
    )
  );

CREATE POLICY "Store managers can create inventory transactions"
  ON inventory_transactions FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM inventory 
      WHERE inventory.id = inventory_transactions.inventory_id 
      AND inventory.store_id = ANY(get_user_store_ids())
    ) 
    AND (user_has_role('store_manager') OR user_has_role('vendor_admin'))
  );

-- =====================================================
-- ORDERS POLICIES
-- =====================================================

CREATE POLICY "Users can view orders in their stores"
  ON orders FOR SELECT
  USING (store_id = ANY(get_user_store_ids()));

CREATE POLICY "Staff can create orders"
  ON orders FOR INSERT
  WITH CHECK (store_id = ANY(get_user_store_ids()));

CREATE POLICY "Staff can update orders"
  ON orders FOR UPDATE
  USING (store_id = ANY(get_user_store_ids()));

-- =====================================================
-- ORDER ITEMS POLICIES
-- =====================================================

CREATE POLICY "Users can view order items in their stores"
  ON order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE orders.id = order_items.order_id 
      AND orders.store_id = ANY(get_user_store_ids())
    )
  );

CREATE POLICY "Staff can create order items"
  ON order_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE orders.id = order_items.order_id 
      AND orders.store_id = ANY(get_user_store_ids())
    )
  );

-- =====================================================
-- ORDER ITEM ADDONS POLICIES
-- =====================================================

CREATE POLICY "Users can view order item addons"
  ON order_item_addons FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM order_items 
      JOIN orders ON orders.id = order_items.order_id
      WHERE order_items.id = order_item_addons.order_item_id 
      AND orders.store_id = ANY(get_user_store_ids())
    )
  );

CREATE POLICY "Staff can create order item addons"
  ON order_item_addons FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM order_items 
      JOIN orders ON orders.id = order_items.order_id
      WHERE order_items.id = order_item_addons.order_item_id 
      AND orders.store_id = ANY(get_user_store_ids())
    )
  );

-- =====================================================
-- PAYMENTS POLICIES
-- =====================================================

CREATE POLICY "Users can view payments in their stores"
  ON payments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE orders.id = payments.order_id 
      AND orders.store_id = ANY(get_user_store_ids())
    )
  );

CREATE POLICY "Staff can create payments"
  ON payments FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE orders.id = payments.order_id 
      AND orders.store_id = ANY(get_user_store_ids())
    )
  );

CREATE POLICY "Staff can update payments"
  ON payments FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE orders.id = payments.order_id 
      AND orders.store_id = ANY(get_user_store_ids())
    )
  );

-- =====================================================
-- SPLIT PAYMENTS POLICIES
-- =====================================================

CREATE POLICY "Users can view split payments"
  ON split_payments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM payments 
      JOIN orders ON orders.id = payments.order_id
      WHERE payments.id = split_payments.payment_id 
      AND orders.store_id = ANY(get_user_store_ids())
    )
  );

CREATE POLICY "Staff can create split payments"
  ON split_payments FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM payments 
      JOIN orders ON orders.id = payments.order_id
      WHERE payments.id = split_payments.payment_id 
      AND orders.store_id = ANY(get_user_store_ids())
    )
  );

-- =====================================================
-- CUSTOMERS POLICIES
-- =====================================================

CREATE POLICY "Users can view customers in their vendor"
  ON customers FOR SELECT
  USING (vendor_id = get_user_vendor_id());

CREATE POLICY "Staff can create/update customers"
  ON customers FOR ALL
  USING (vendor_id = get_user_vendor_id());

-- =====================================================
-- CUSTOMER FAVORITES POLICIES
-- =====================================================

CREATE POLICY "Users can view customer favorites"
  ON customer_favorites FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM customers 
      WHERE customers.id = customer_favorites.customer_id 
      AND customers.vendor_id = get_user_vendor_id()
    )
  );

CREATE POLICY "Staff can manage customer favorites"
  ON customer_favorites FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM customers 
      WHERE customers.id = customer_favorites.customer_id 
      AND customers.vendor_id = get_user_vendor_id()
    )
  );

-- =====================================================
-- DAILY SALES SUMMARY POLICIES
-- =====================================================

CREATE POLICY "Users can view sales summary in their stores"
  ON daily_sales_summary FOR SELECT
  USING (store_id = ANY(get_user_store_ids()));

-- =====================================================
-- PRODUCT ANALYTICS POLICIES
-- =====================================================

CREATE POLICY "Users can view product analytics in their stores"
  ON product_analytics FOR SELECT
  USING (store_id = ANY(get_user_store_ids()));

-- =====================================================
-- KITCHEN QUEUE POLICIES
-- =====================================================

CREATE POLICY "Kitchen staff can view kitchen queue"
  ON kitchen_queue FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE orders.id = kitchen_queue.order_id 
      AND orders.store_id = ANY(get_user_store_ids())
    )
  );

CREATE POLICY "Kitchen staff can update kitchen queue"
  ON kitchen_queue FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE orders.id = kitchen_queue.order_id 
      AND orders.store_id = ANY(get_user_store_ids())
    ) 
    AND user_has_role('kitchen_staff')
  );

CREATE POLICY "System can create kitchen queue items"
  ON kitchen_queue FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE orders.id = kitchen_queue.order_id 
      AND orders.store_id = ANY(get_user_store_ids())
    )
  );

-- =====================================================
-- NOTIFICATIONS POLICIES
-- =====================================================

CREATE POLICY "Users can view their own notifications"
  ON notifications FOR SELECT
  USING (
    auth.uid() = user_id 
    OR store_id = ANY(get_user_store_ids())
  );

CREATE POLICY "Users can update their own notifications"
  ON notifications FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications"
  ON notifications FOR INSERT
  WITH CHECK (true);
