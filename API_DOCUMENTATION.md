# Orderly - API Documentation

## Overview

This document describes the API endpoints and server actions available in the Orderly restaurant management system.

## Base URL

\`\`\`
Development: http://localhost:3000/api
Production:  https://your-domain.com/api
\`\`\`

## Authentication

All API requests require authentication via JWT token in cookies (automatically handled by middleware).

**Headers**:
\`\`\`
Cookie: sb-access-token=<jwt_token>
\`\`\`

## Error Responses

All endpoints return consistent error format:

\`\`\`json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {}
}
\`\`\`

**HTTP Status Codes**:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

---

## Products API

### List Products

\`\`\`http
GET /api/products?store_id={store_id}&category={category_id}&search={query}
\`\`\`

**Query Parameters**:
- `store_id` (required) - Store ID
- `category` (optional) - Filter by category
- `search` (optional) - Search by name

**Response**:
\`\`\`json
{
  "products": [
    {
      "id": "uuid",
      "name": "Margherita Pizza",
      "description": "Classic pizza with tomato and mozzarella",
      "price": 299.00,
      "tax_percentage": 5.00,
      "category_id": "uuid",
      "category": {
        "id": "uuid",
        "name": "Main Course"
      },
      "is_available": true,
      "is_vegetarian": true,
      "image_url": "https://...",
      "inventory": {
        "quantity": 45,
        "unit": "piece",
        "low_stock_threshold": 10
      }
    }
  ]
}
\`\`\`

### Get Product

\`\`\`http
GET /api/products/{id}
\`\`\`

**Response**:
\`\`\`json
{
  "id": "uuid",
  "name": "Margherita Pizza",
  "description": "Classic pizza...",
  "price": 299.00,
  "addons": [
    {
      "id": "uuid",
      "name": "Extra Cheese",
      "price": 50.00
    }
  ]
}
\`\`\`

### Create Product

\`\`\`http
POST /api/products
Content-Type: application/json

{
  "name": "Margherita Pizza",
  "description": "Classic pizza",
  "category_id": "uuid",
  "price": 299.00,
  "tax_percentage": 5.00,
  "is_vegetarian": true,
  "stock_quantity": 50,
  "stock_unit": "piece",
  "low_stock_threshold": 10
}
\`\`\`

**Response**:
\`\`\`json
{
  "id": "uuid",
  "name": "Margherita Pizza",
  "created_at": "2025-01-15T10:00:00Z"
}
\`\`\`

### Update Product

\`\`\`http
PUT /api/products/{id}
Content-Type: application/json

{
  "price": 319.00,
  "is_available": true
}
\`\`\`

### Delete Product

\`\`\`http
DELETE /api/products/{id}
\`\`\`

---

## Orders API

### Create Order

\`\`\`http
POST /api/orders
Content-Type: application/json

{
  "store_id": "uuid",
  "kiosk_id": "uuid",
  "order_type": "dine-in",
  "table_number": "5",
  "customer_id": "uuid",
  "items": [
    {
      "product_id": "uuid",
      "quantity": 2,
      "special_instructions": "Extra spicy",
      "addons": ["addon_uuid_1", "addon_uuid_2"]
    }
  ],
  "payment_method": "upi",
  "tip_amount": 20.00
}
\`\`\`

**Response**:
\`\`\`json
{
  "order_id": "uuid",
  "order_number": "ORD-001",
  "total_amount": 648.00,
  "status": "pending",
  "created_at": "2025-01-15T10:30:00Z"
}
\`\`\`

### Get Order

\`\`\`http
GET /api/orders/{id}
\`\`\`

**Response**:
\`\`\`json
{
  "id": "uuid",
  "order_number": "ORD-001",
  "status": "preparing",
  "order_type": "dine-in",
  "table_number": "5",
  "total_amount": 648.00,
  "items": [
    {
      "product_name": "Margherita Pizza",
      "quantity": 2,
      "price": 299.00,
      "subtotal": 598.00,
      "special_instructions": "Extra spicy"
    }
  ],
  "payments": [
    {
      "method": "upi",
      "amount": 648.00,
      "status": "completed"
    }
  ],
  "created_at": "2025-01-15T10:30:00Z"
}
\`\`\`

### Update Order Status

\`\`\`http
PATCH /api/orders/{id}/status
Content-Type: application/json

{
  "status": "preparing"
}
\`\`\`

**Valid Status Transitions**:
- `pending` → `preparing`
- `preparing` → `ready`
- `ready` → `served` (dine-in) or `completed` (takeaway)
- Any → `cancelled`

### List Orders

\`\`\`http
GET /api/orders?store_id={store_id}&status={status}&date={date}
\`\`\`

**Query Parameters**:
- `store_id` (required)
- `status` (optional) - Filter by status
- `date` (optional) - Filter by date (YYYY-MM-DD)
- `page` (optional) - Page number (default: 1)
- `limit` (optional) - Results per page (default: 50)

---

## Inventory API

### Get Inventory

\`\`\`http
GET /api/inventory?store_id={store_id}
\`\`\`

**Response**:
\`\`\`json
{
  "inventory": [
    {
      "id": "uuid",
      "product_id": "uuid",
      "product": {
        "name": "Margherita Pizza"
      },
      "quantity": 45,
      "unit": "piece",
      "low_stock_threshold": 10,
      "is_low_stock": false
    }
  ]
}
\`\`\`

### Update Stock

\`\`\`http
PATCH /api/inventory/{id}
Content-Type: application/json

{
  "quantity": 50,
  "adjustment_reason": "Restock"
}
\`\`\`

---

## Analytics API

### Get Dashboard Metrics

\`\`\`http
GET /api/analytics?store_id={store_id}&date_range={range}
\`\`\`

**Query Parameters**:
- `store_id` (required)
- `date_range` (required) - `7d`, `30d`, `90d`

**Response**:
\`\`\`json
{
  "total_revenue": 125000.00,
  "total_orders": 450,
  "avg_order_value": 278.00,
  "completion_rate": 95.5,
  "sales_trend": [
    {
      "date": "Jan 1",
      "revenue": 8500.00,
      "orders": 35
    }
  ],
  "top_products": [
    {
      "name": "Margherita Pizza",
      "quantity": 120,
      "revenue": 35880.00
    }
  ],
  "order_type_distribution": [
    { "name": "Dine In", "value": 280 },
    { "name": "Takeaway", "value": 170 }
  ]
}
\`\`\`

### Export Report

\`\`\`http
POST /api/analytics/export
Content-Type: application/json

{
  "store_id": "uuid",
  "date_range": "30d",
  "format": "csv"
}
\`\`\`

**Response**: CSV file download

---

## Categories API

### List Categories

\`\`\`http
GET /api/categories?store_id={store_id}
\`\`\`

**Response**:
\`\`\`json
{
  "categories": [
    {
      "id": "uuid",
      "name": "Appetizers",
      "display_order": 1,
      "product_count": 12
    }
  ]
}
\`\`\`

---

## Customers API

### Get Customer

\`\`\`http
GET /api/customers/{id}
\`\`\`

**Response**:
\`\`\`json
{
  "id": "uuid",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+919876543210",
  "loyalty_points": 450,
  "total_orders": 15,
  "total_spent": 12500.00
}
\`\`\`

### Create Customer

\`\`\`http
POST /api/customers
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+919876543210"
}
\`\`\`

---

## Tables API

### List Tables

\`\`\`http
GET /api/tables?store_id={store_id}
\`\`\`

**Response**:
\`\`\`json
{
  "tables": [
    {
      "id": "uuid",
      "table_number": "5",
      "capacity": 4,
      "status": "occupied",
      "current_order_id": "uuid"
    }
  ]
}
\`\`\`

### Update Table Status

\`\`\`http
PATCH /api/tables/{id}/status
Content-Type: application/json

{
  "status": "available"
}
\`\`\`

---

## Real-time Events

Subscribe to real-time updates via Supabase client:

### Kitchen Orders

\`\`\`typescript
supabase
  .channel('kitchen-orders')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'orders',
    filter: `store_id=eq.${storeId}`
  }, (payload) => {
    // Handle new/updated orders
  })
  .subscribe()
\`\`\`

### Inventory Alerts

\`\`\`typescript
supabase
  .channel('inventory-alerts')
  .on('postgres_changes', {
    event: 'UPDATE',
    schema: 'public',
    table: 'inventory',
    filter: `store_id=eq.${storeId}`
  }, (payload) => {
    // Handle low stock alerts
  })
  .subscribe()
\`\`\`

---

## Rate Limiting

API endpoints are rate-limited to prevent abuse:

- **Anonymous**: 60 requests/minute
- **Authenticated**: 300 requests/minute
- **Admin**: 1000 requests/minute

**Headers**:
\`\`\`
X-RateLimit-Limit: 300
X-RateLimit-Remaining: 285
X-RateLimit-Reset: 1642345678
\`\`\`

---

## Webhooks (Future)

Subscribe to events via webhooks:

### Order Created
\`\`\`json
{
  "event": "order.created",
  "data": {
    "order_id": "uuid",
    "store_id": "uuid",
    "total_amount": 648.00
  }
}
\`\`\`

### Payment Completed
\`\`\`json
{
  "event": "payment.completed",
  "data": {
    "payment_id": "uuid",
    "order_id": "uuid",
    "amount": 648.00
  }
}
\`\`\`

---

## Testing

### Test Credentials

\`\`\`
Email: admin@orderly.com
Password: admin123
Role: vendor_admin
\`\`\`

### Sample API Call

\`\`\`bash
curl -X GET \
  'http://localhost:3000/api/products?store_id=<store_id>' \
  -H 'Cookie: sb-access-token=<jwt_token>'
\`\`\`

---

## Support

For API support:
- Email: api@orderly.app
- Documentation: https://docs.orderly.app/api
- GitHub Issues: https://github.com/orderly/issues
