export interface Vendor {
  id: string
  name: string
  email: string
  phone: string | null
  currency: string
  timezone: string
  theme_config: {
    primary_color: string
    secondary_color: string
    accent_color: string
    logo_url: string | null
  }
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Store {
  id: string
  vendor_id: string
  name: string
  address: string | null
  city: string | null
  state: string | null
  postal_code: string | null
  country: string
  phone: string | null
  email: string | null
  tax_config: {
    gst_number: string | null
    service_tax_rate: number
    vat_rate: number
    cgst_rate: number
    sgst_rate: number
  }
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface UserRole {
  id: string
  user_id: string
  vendor_id: string | null
  store_id: string | null
  role: "vendor_admin" | "store_manager" | "cashier" | "kitchen_staff" | "waiter"
  pin_code: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface UserProfile {
  id: string
  full_name: string
  phone: string | null
  avatar_url: string | null
  preferences: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  vendor_id: string
  name: string
  description: string | null
  image_url: string | null
  display_order: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  vendor_id: string
  category_id: string | null
  name: string
  description: string | null
  image_url: string | null
  base_price: number
  tax_rate: number
  is_vegetarian: boolean
  is_vegan: boolean
  spice_level: "none" | "mild" | "medium" | "hot" | "extra_hot" | null
  prep_time_minutes: number
  calories: number | null
  tags: string[] | null
  is_available: boolean
  is_featured: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface Addon {
  id: string
  vendor_id: string
  name: string
  description: string | null
  price: number
  addon_type: "topping" | "side" | "beverage" | "extra" | "customization"
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  order_number: string
  store_id: string
  kiosk_id: string | null
  table_id: string | null
  customer_name: string | null
  customer_phone: string | null
  customer_email: string | null
  order_type: "dine_in" | "takeaway" | "delivery" | "qr_order"
  status: "pending" | "confirmed" | "preparing" | "ready" | "served" | "completed" | "cancelled"
  subtotal: number
  tax_amount: number
  discount_amount: number
  tip_amount: number
  total_amount: number
  payment_status: "pending" | "partial" | "paid" | "refunded"
  notes: string | null
  kitchen_notes: string | null
  estimated_ready_time: string | null
  completed_at: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string | null
  combo_id: string | null
  quantity: number
  unit_price: number
  subtotal: number
  special_instructions: string | null
  created_at: string
}

export interface CartItem {
  product: Product
  quantity: number
  addons: Addon[]
  special_instructions?: string
}
