# Orderly - Modern Restaurant Management System

A complete, production-ready fullstack restaurant management solution built with Next.js 15, React 19, Supabase, and Tailwind CSS.

## Overview

Orderly is an end-to-end restaurant management platform designed for the Indian market, featuring:

- **Self-Service Billing Kiosk** - Customer-facing ordering system
- **Admin Billing System** - Staff management interface with advanced features
- **Kitchen Display System** - Real-time order streaming for kitchen staff
- **Product & Inventory Management** - Complete CRUD operations with stock tracking
- **Analytics & Reporting** - Comprehensive sales insights and export capabilities

## Tech Stack

### Frontend
- **Next.js 15** (App Router) with React 19
- **Tailwind CSS v4** for styling
- **shadcn/ui** component library
- **Framer Motion** for animations
- **Recharts** for data visualization
- **Zustand** for cart state management
- **SWR** for data fetching and caching

### Backend
- **Next.js API Routes** & Server Actions
- **Supabase** (PostgreSQL + Real-time + Auth)
- **Upstash Redis** for caching
- **Row Level Security** (RLS) for multi-tenancy

### Features
- Real-time order updates via Supabase subscriptions
- Multi-currency support (default: INR)
- Role-based access control (RBAC)
- Responsive design for kiosks, tablets, desktops
- Light/Dark mode support
- Audio notifications for kitchen
- CSV export for reports
- Low stock alerts

## Project Structure

\`\`\`
orderly/
├── app/
│   ├── auth/              # Authentication pages
│   │   ├── login/
│   │   ├── signup/
│   │   └── verify-email/
│   ├── dashboard/         # Main dashboard layout
│   │   ├── products/      # Product management
│   │   ├── inventory/     # Inventory tracking
│   │   └── analytics/     # Reports & analytics
│   ├── kiosk/            # Self-service kiosk
│   │   ├── menu/
│   │   ├── product/
│   │   ├── cart/
│   │   ├── checkout/
│   │   └── success/
│   ├── admin/            # Admin billing system
│   ├── kitchen/          # Kitchen display
│   └── settings/         # User settings
├── components/
│   ├── auth/             # Auth guards & utilities
│   ├── layout/           # Sidebar, header
│   └── ui/               # shadcn/ui components
├── lib/
│   ├── supabase/         # Supabase client utilities
│   ├── hooks/            # Custom React hooks
│   ├── types.ts          # TypeScript types
│   └── auth.ts           # Auth helpers
├── scripts/              # SQL migration scripts
│   ├── 001_create_core_tables.sql
│   ├── 002_row_level_security.sql
│   ├── 003_seed_demo_data.sql
│   └── 004_triggers_and_functions.sql
└── middleware.ts         # Auth middleware
\`\`\`

## Database Schema

### Core Tables

**Hierarchy:** `Vendor → Store → Kiosk`

- **vendors** - Restaurant chains or franchises
- **stores** - Individual restaurant locations
- **kiosks** - Self-service terminals per store
- **users** - Authentication and user management
- **user_roles** - Role assignments (vendor_admin, store_manager, cashier, kitchen_staff)

### Product Management
- **categories** - Food categories (appetizers, mains, desserts, etc.)
- **products** - Menu items with pricing and details
- **product_addons** - Customization options (extra cheese, etc.)
- **inventory** - Stock tracking with automatic deductions

### Order Management
- **customers** - Customer profiles with loyalty points
- **orders** - Order header with totals and status
- **order_items** - Line items with quantities and customizations
- **payments** - Payment tracking (UPI, Card, Cash)
- **tables** - Dine-in table management

### Analytics
- **daily_sales** - Aggregated daily metrics
- **kitchen_queue** - Real-time kitchen order queue

## Getting Started

### Prerequisites

- Node.js 18+ 
- Supabase account
- Upstash Redis account (optional for caching)

### Installation

1. **Clone the repository**
   \`\`\`bash
   git clone <repository-url>
   cd orderly
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   \`\`\`

3. **Environment Variables**

   The following environment variables are already configured:
   - `SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `KV_REST_API_URL`
   - `KV_REST_API_TOKEN`
   - `POSTGRES_URL`

4. **Run Database Migrations**

   Execute the SQL scripts in order:
   \`\`\`sql
   -- Run these in your Supabase SQL Editor or use the v0 script execution
   scripts/001_create_core_tables.sql
   scripts/002_row_level_security.sql
   scripts/003_seed_demo_data.sql
   scripts/004_triggers_and_functions.sql
   \`\`\`

5. **Start Development Server**
   \`\`\`bash
   npm run dev
   \`\`\`

6. **Access the Application**
   - Main App: `http://localhost:3000`
   - Kiosk: `http://localhost:3000/kiosk`
   - Kitchen: `http://localhost:3000/kitchen`
   - Admin: `http://localhost:3000/admin`

## User Roles & Permissions

### Vendor Admin
- Full access to all features
- Manage stores, users, and settings
- View analytics across all stores

### Store Manager
- Manage products and inventory
- Access admin billing and reports
- View kitchen display
- Cannot manage users or vendor settings

### Cashier
- Access admin billing system
- Process orders and payments
- View order history

### Kitchen Staff
- Access kitchen display system only
- Update order status (preparing → ready → served)

## Key Features

### Self-Service Kiosk
- Touch-optimized interface
- Order type selection (Dine-in / Takeaway)
- Category-based product browsing
- Product search and filtering
- Add-on customization
- Cart management with quantity adjustments
- Multiple payment options (UPI with QR, Card, Cash)
- Split payments and tips support
- Automatic receipt generation

### Admin Billing System
- Quick order creation
- Table management for dine-in
- Customer lookup and loyalty tracking
- Order search and filtering
- Detailed order view with item breakdown
- Payment tracking and status updates

### Kitchen Management
- Real-time order streaming
- Kanban-style display (Pending → Preparing → Ready)
- Audio notifications for new orders
- Time tracking with urgent order highlighting
- One-click status updates
- Order details with special instructions

### Product Management
- CRUD operations for products
- Category assignment
- Pricing with tax configuration
- Availability toggle
- Vegetarian/Non-vegetarian marking
- Image upload support
- Inventory integration

### Inventory Management
- Real-time stock tracking
- Automatic deduction on orders
- Low stock alerts
- Quick stock adjustment (±1)
- Unit configuration (piece, kg, liter, box)
- Visual stock status indicators

### Analytics Dashboard
- Key metrics (revenue, orders, avg order value, completion rate)
- Date range filtering (7d, 30d, 90d)
- Sales trend line chart
- Top products bar chart
- Order type distribution (pie chart)
- Payment method distribution (pie chart)
- Best-selling products table with rankings
- CSV export for all reports

## Real-time Features

Orderly uses Supabase Real-time subscriptions for:

1. **Kitchen Display** - Automatic updates when orders are placed or status changes
2. **Inventory Alerts** - Instant notifications when stock falls below threshold
3. **Order Status** - Live updates across admin and kiosk interfaces

## Multi-tenancy

The system implements strict multi-tenancy using:

- **Row Level Security (RLS)** policies on all tables
- Vendor/Store ID filtering in all queries
- Isolated data per vendor in shared database
- Optional: Separate databases per vendor for enterprise

## Payment Integration

Currently implemented as mock/test mode. To integrate with Razorpay:

1. Add Razorpay API keys to environment variables
2. Update `app/kiosk/checkout/page.tsx` with Razorpay SDK
3. Handle webhooks for payment confirmation
4. Update order status on successful payment

## Deployment

### Vercel (Recommended)

1. **Connect GitHub Repository**
   \`\`\`bash
   git remote add origin <your-repo-url>
   git push -u origin main
   \`\`\`

2. **Deploy to Vercel**
   - Import project from GitHub
   - Environment variables are already configured
   - Deploy

3. **Configure Custom Domain** (Optional)
   - Add domain in Vercel dashboard
   - Update DNS records

### Database Hosting

- Supabase is already configured and hosted
- Production-ready with automatic backups
- Enable Point-in-Time Recovery (PITR) for critical data

## Future Enhancements

### Phase 2 Features
- QR code ordering for dine-in tables
- Customer loyalty program UI
- Reservation system
- Multi-language support (Hindi, Tamil, etc.)
- Delivery platform integration (Swiggy, Zomato)
- Employee shift management
- Supplier management portal
- Advanced analytics (predictive insights, trends)

### Phase 3 Features
- Mobile apps (React Native)
- WhatsApp ordering integration
- AI-powered recommendations
- Dynamic pricing
- Franchise management portal
- Multi-currency transactions

## Performance Optimization

- **Database Indexing** - All foreign keys and frequently queried columns
- **SWR Caching** - Client-side data caching with automatic revalidation
- **Redis Caching** - Session and frequently accessed data
- **Image Optimization** - Next.js Image component with lazy loading
- **Code Splitting** - Automatic route-based splitting
- **Real-time Subscriptions** - Efficient PostgreSQL LISTEN/NOTIFY

## Security

- Row Level Security (RLS) on all tables
- JWT-based authentication via Supabase
- HTTPS enforced in production
- SQL injection prevention via parameterized queries
- XSS protection via React's built-in escaping
- CSRF tokens for sensitive operations
- Rate limiting on API routes (Redis-based)

## Testing

### Run Tests (Future Implementation)
\`\`\`bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Coverage report
npm run test:coverage
\`\`\`

### Recommended Test Coverage
- Auth flows (login, signup, logout)
- Order creation and payment processing
- Kitchen status updates
- Inventory deductions
- Real-time subscriptions

## Troubleshooting

### Orders not appearing in kitchen display
- Check Supabase real-time is enabled
- Verify store_id matches in orders and kitchen display
- Check browser console for WebSocket errors

### Low stock alerts not triggering
- Verify trigger function is created: `check_low_stock_trigger`
- Check inventory table has `low_stock_threshold` set
- Review Supabase logs for errors

### Authentication errors
- Clear browser cookies and localStorage
- Verify Supabase environment variables
- Check middleware.ts is properly configured

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues and questions:
- Create an issue in GitHub
- Email: support@orderly.app
- Documentation: https://docs.orderly.app

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Database & Auth by [Supabase](https://supabase.com/)
- Caching by [Upstash](https://upstash.com/)
- Deployed on [Vercel](https://vercel.com/)

---

**Built with ❤️ for restaurants in India and beyond.**
