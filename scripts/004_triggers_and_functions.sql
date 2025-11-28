-- =====================================================
-- BUSINESS LOGIC TRIGGERS AND FUNCTIONS
-- =====================================================

-- =====================================================
-- FUNCTION: Auto-create user profile after signup
-- =====================================================

CREATE OR REPLACE FUNCTION create_user_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_profiles (id, full_name, phone)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'phone', NULL)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_profile();

-- =====================================================
-- FUNCTION: Generate order number
-- =====================================================

CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT AS $$
DECLARE
  new_number TEXT;
  counter INTEGER;
BEGIN
  -- Format: ORD-YYYYMMDD-NNNN
  SELECT COUNT(*) + 1 INTO counter
  FROM orders
  WHERE DATE(created_at) = CURRENT_DATE;
  
  new_number := 'ORD-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' || LPAD(counter::TEXT, 4, '0');
  RETURN new_number;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION set_order_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.order_number IS NULL THEN
    NEW.order_number := generate_order_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_order_number_trigger ON orders;
CREATE TRIGGER set_order_number_trigger
  BEFORE INSERT ON orders
  FOR EACH ROW
  EXECUTE FUNCTION set_order_number();

-- =====================================================
-- FUNCTION: Update inventory on order completion
-- =====================================================

CREATE OR REPLACE FUNCTION update_inventory_on_order()
RETURNS TRIGGER AS $$
BEGIN
  -- Only decrease inventory when order is confirmed
  IF NEW.status = 'confirmed' AND OLD.status != 'confirmed' THEN
    -- Decrease inventory for each product in the order
    UPDATE inventory
    SET current_stock = current_stock - oi.quantity
    FROM order_items oi
    WHERE inventory.product_id = oi.product_id
      AND inventory.store_id = NEW.store_id
      AND oi.order_id = NEW.id;
    
    -- Create inventory transactions
    INSERT INTO inventory_transactions (inventory_id, transaction_type, quantity, notes)
    SELECT 
      i.id,
      'sale',
      -oi.quantity,
      'Order: ' || NEW.order_number
    FROM order_items oi
    JOIN inventory i ON i.product_id = oi.product_id AND i.store_id = NEW.store_id
    WHERE oi.order_id = NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_inventory_trigger ON orders;
CREATE TRIGGER update_inventory_trigger
  AFTER UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_inventory_on_order();

-- =====================================================
-- FUNCTION: Create kitchen queue items on order
-- =====================================================

CREATE OR REPLACE FUNCTION create_kitchen_queue_items()
RETURNS TRIGGER AS $$
BEGIN
  -- Create kitchen queue item for each order item when order is confirmed
  IF NEW.status = 'confirmed' THEN
    INSERT INTO kitchen_queue (order_id, order_item_id, status, priority)
    SELECT 
      NEW.id,
      oi.id,
      'pending',
      CASE 
        WHEN NEW.order_type = 'dine_in' THEN 1
        WHEN NEW.order_type = 'takeaway' THEN 2
        ELSE 3
      END
    FROM order_items oi
    WHERE oi.order_id = NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS create_kitchen_queue_trigger ON orders;
CREATE TRIGGER create_kitchen_queue_trigger
  AFTER INSERT OR UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION create_kitchen_queue_items();

-- =====================================================
-- FUNCTION: Update customer loyalty on order
-- =====================================================

CREATE OR REPLACE FUNCTION update_customer_loyalty()
RETURNS TRIGGER AS $$
DECLARE
  customer_record customers%ROWTYPE;
  points_earned INTEGER;
BEGIN
  -- Only process completed orders
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    -- Calculate loyalty points (1 point per 100 rupees spent)
    points_earned := FLOOR(NEW.total_amount / 100);
    
    -- Get vendor_id from store
    SELECT vendor_id INTO customer_record
    FROM stores
    WHERE id = NEW.store_id;
    
    -- Update or create customer record
    IF NEW.customer_phone IS NOT NULL THEN
      INSERT INTO customers (vendor_id, phone, name, loyalty_points, total_orders, total_spent, first_order_date, last_order_date)
      VALUES (
        (SELECT vendor_id FROM stores WHERE id = NEW.store_id),
        NEW.customer_phone,
        NEW.customer_name,
        points_earned,
        1,
        NEW.total_amount,
        NEW.created_at,
        NEW.completed_at
      )
      ON CONFLICT (vendor_id, phone) 
      DO UPDATE SET
        name = COALESCE(EXCLUDED.name, customers.name),
        loyalty_points = customers.loyalty_points + points_earned,
        total_orders = customers.total_orders + 1,
        total_spent = customers.total_spent + NEW.total_amount,
        last_order_date = NEW.completed_at,
        updated_at = NOW();
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_customer_loyalty_trigger ON orders;
CREATE TRIGGER update_customer_loyalty_trigger
  AFTER UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_customer_loyalty();

-- =====================================================
-- FUNCTION: Update daily sales summary
-- =====================================================

CREATE OR REPLACE FUNCTION update_daily_sales_summary()
RETURNS TRIGGER AS $$
BEGIN
  -- Only process completed orders
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    INSERT INTO daily_sales_summary (
      store_id,
      date,
      total_orders,
      total_revenue,
      total_tax,
      total_discount,
      total_tips,
      dine_in_orders,
      takeaway_orders,
      delivery_orders,
      avg_order_value
    )
    VALUES (
      NEW.store_id,
      DATE(NEW.completed_at),
      1,
      NEW.total_amount,
      NEW.tax_amount,
      NEW.discount_amount,
      NEW.tip_amount,
      CASE WHEN NEW.order_type = 'dine_in' THEN 1 ELSE 0 END,
      CASE WHEN NEW.order_type = 'takeaway' THEN 1 ELSE 0 END,
      CASE WHEN NEW.order_type = 'delivery' THEN 1 ELSE 0 END,
      NEW.total_amount
    )
    ON CONFLICT (store_id, date)
    DO UPDATE SET
      total_orders = daily_sales_summary.total_orders + 1,
      total_revenue = daily_sales_summary.total_revenue + NEW.total_amount,
      total_tax = daily_sales_summary.total_tax + NEW.tax_amount,
      total_discount = daily_sales_summary.total_discount + NEW.discount_amount,
      total_tips = daily_sales_summary.total_tips + NEW.tip_amount,
      dine_in_orders = daily_sales_summary.dine_in_orders + CASE WHEN NEW.order_type = 'dine_in' THEN 1 ELSE 0 END,
      takeaway_orders = daily_sales_summary.takeaway_orders + CASE WHEN NEW.order_type = 'takeaway' THEN 1 ELSE 0 END,
      delivery_orders = daily_sales_summary.delivery_orders + CASE WHEN NEW.order_type = 'delivery' THEN 1 ELSE 0 END,
      avg_order_value = (daily_sales_summary.total_revenue + NEW.total_amount) / (daily_sales_summary.total_orders + 1);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_daily_sales_summary_trigger ON orders;
CREATE TRIGGER update_daily_sales_summary_trigger
  AFTER UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_daily_sales_summary();

-- =====================================================
-- FUNCTION: Send low inventory notifications
-- =====================================================

CREATE OR REPLACE FUNCTION check_low_inventory()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if stock falls below threshold
  IF NEW.current_stock < NEW.min_stock_threshold AND 
     OLD.current_stock >= NEW.min_stock_threshold THEN
    
    -- Create notification for store managers
    INSERT INTO notifications (store_id, type, title, message, data)
    SELECT 
      NEW.store_id,
      'low_inventory',
      'Low Stock Alert',
      'Product ' || p.name || ' is running low (Stock: ' || NEW.current_stock || ')',
      jsonb_build_object(
        'inventory_id', NEW.id,
        'product_id', NEW.product_id,
        'current_stock', NEW.current_stock,
        'threshold', NEW.min_stock_threshold
      )
    FROM products p
    WHERE p.id = NEW.product_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS check_low_inventory_trigger ON inventory;
CREATE TRIGGER check_low_inventory_trigger
  AFTER UPDATE ON inventory
  FOR EACH ROW
  EXECUTE FUNCTION check_low_inventory();
