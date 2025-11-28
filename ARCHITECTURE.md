# Orderly - System Architecture

## Overview

Orderly is a modern, scalable restaurant management system built on a serverless architecture using Next.js, Supabase, and edge computing principles.

## Architecture Diagram

\`\`\`
┌─────────────────────────────────────────────────────────────┐
│                        Client Layer                          │
├──────────────┬──────────────┬──────────────┬────────────────┤
│   Kiosk UI   │  Admin UI    │  Kitchen UI  │  Analytics UI  │
│  (Customers) │  (Staff)     │  (Kitchen)   │  (Managers)    │
└──────┬───────┴──────┬───────┴──────┬───────┴────────┬───────┘
       │              │              │                │
       └──────────────┴──────────────┴────────────────┘
                          │
                          ▼
         ┌────────────────────────────────────┐
         │      Next.js Application           │
         │  (App Router + Server Actions)     │
         ├────────────────────────────────────┤
         │  • API Routes                      │
         │  • Server Components               │
         │  • Client Components               │
         │  • Middleware (Auth)               │
         └────────┬────────────────┬──────────┘
                  │                │
         ┌────────▼────────┐  ┌───▼──────────┐
         │   Supabase      │  │ Upstash Redis│
         ├─────────────────┤  ├──────────────┤
         │ • PostgreSQL    │  │ • Sessions   │
         │ • Authentication│  │ • Cache      │
         │ • Real-time     │  │ • Rate Limit │
         │ • Storage       │  └──────────────┘
         └─────────────────┘
\`\`\`

## Technology Stack

### Frontend Layer
- **Framework**: Next.js 15 (React 19)
- **Styling**: Tailwind CSS v4
- **State Management**: 
  - React Context (auth, theme)
  - Zustand (cart state)
  - SWR (server state)
- **UI Library**: shadcn/ui
- **Charts**: Recharts
- **Animations**: Framer Motion

### Backend Layer
- **Runtime**: Node.js (Next.js API Routes)
- **Database**: PostgreSQL (via Supabase)
- **ORM**: Raw SQL with @neondatabase/serverless
- **Authentication**: Supabase Auth (JWT)
- **Real-time**: Supabase Real-time (WebSockets)
- **Caching**: Upstash Redis (serverless)

### Infrastructure
- **Hosting**: Vercel Edge Network
- **Database Hosting**: Supabase Cloud
- **CDN**: Vercel CDN
- **DNS**: Vercel DNS / Cloudflare

## Data Architecture

### Multi-tenancy Model

**Hierarchy**: Vendor → Store → Kiosk

\`\`\`
Vendor (Restaurant Chain)
  └── Store (Location)
       ├── Kiosk 1
       ├── Kiosk 2
       └── Tables
\`\`\`

**Isolation Strategy**: Row Level Security (RLS)
- All queries filtered by vendor_id and store_id
- Postgres RLS policies enforce data isolation
- No cross-tenant data leakage possible

### Database Schema Highlights

**Core Entities**:
- vendors, stores, kiosks
- users, user_roles
- categories, products, product_addons
- inventory
- customers, orders, order_items, payments
- tables
- daily_sales, kitchen_queue

**Key Relationships**:
- One vendor → Many stores
- One store → Many kiosks, products, orders
- One order → Many order_items
- One product → One inventory record
- Many-to-many: products ↔ addons

### Indexing Strategy

\`\`\`sql
-- Performance-critical indexes
CREATE INDEX idx_orders_store_status ON orders(store_id, status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_order_items_product ON order_items(product_id);
CREATE INDEX idx_inventory_store_product ON inventory(store_id, product_id);
CREATE INDEX idx_products_category ON products(category_id);
\`\`\`

## Authentication & Authorization

### Authentication Flow

1. **User Registration** (Supabase Auth)
   - Email/password signup
   - Email verification required
   - User record created in `auth.users`
   - Profile created in `public.users`

2. **Login** (JWT-based)
   - Credentials verified by Supabase
   - Access token (JWT) issued
   - Refresh token for session renewal
   - Stored in HTTP-only cookies

3. **Session Management**
   - Middleware checks auth on protected routes
   - Token refresh handled automatically
   - Session stored in Redis for performance

### Authorization (RBAC)

**Roles**:
- `vendor_admin` - Full access
- `store_manager` - Store-level access
- `cashier` - Admin billing only
- `kitchen_staff` - Kitchen display only

**Enforcement**:
- Component-level: `<RoleGuard>`
- Route-level: Middleware
- Database-level: RLS policies

## Real-time Architecture

### Supabase Real-time Integration

**Channels**:
1. **kitchen-orders** - New orders, status changes
2. **inventory-alerts** - Low stock notifications
3. **order-updates** - Live order tracking

**Implementation**:
\`\`\`typescript
supabase
  .channel('kitchen-orders')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'orders',
    filter: `store_id=eq.${storeId}`
  }, handleOrderChange)
  .subscribe()
\`\`\`

**Benefits**:
- Sub-second latency
- Automatic reconnection
- Presence tracking
- Broadcast messaging

## API Design

### Endpoints Structure

**RESTful Routes**:
\`\`\`
GET    /api/products          - List products
POST   /api/products          - Create product
GET    /api/products/:id      - Get product
PUT    /api/products/:id      - Update product
DELETE /api/products/:id      - Delete product

POST   /api/orders            - Create order
GET    /api/orders/:id        - Get order details
PATCH  /api/orders/:id/status - Update status

GET    /api/analytics         - Get analytics data
POST   /api/analytics/export  - Export report
\`\`\`

**Server Actions** (Next.js):
- Form submissions
- Mutations with revalidation
- Type-safe client-server communication

## Performance Optimization

### Caching Strategy

**Layers**:
1. **Browser Cache** - Static assets (24h)
2. **CDN Cache** - Pages and API responses (1h)
3. **Redis Cache** - Database queries (5-15min)
4. **SWR Cache** - Client-side data (stale-while-revalidate)

**Cache Keys**:
\`\`\`
products:{store_id}
inventory:{store_id}
orders:{store_id}:{date}
analytics:{store_id}:{date_range}
\`\`\`

### Database Query Optimization

- **Eager Loading**: Fetch related data in single query
- **Pagination**: Limit results to 50 per page
- **Materialized Views**: Pre-computed analytics
- **Connection Pooling**: Supabase Supavisor

### Frontend Performance

- **Code Splitting**: Route-based chunks
- **Lazy Loading**: Components and images
- **Memoization**: `useMemo`, `useCallback`
- **Virtual Scrolling**: Large product lists

## Scalability Considerations

### Horizontal Scaling

**Application Layer**:
- Serverless functions scale automatically
- No server state (stateless design)
- CDN handles static content

**Database Layer**:
- Supabase connection pooler (1000+ connections)
- Read replicas for analytics queries
- Partitioning for large tables (orders, analytics)

### Vertical Scaling

**When to scale**:
- Database CPU > 80%
- Response time > 500ms
- Concurrent connections > 500

**Actions**:
- Upgrade Supabase plan
- Optimize slow queries
- Add database indexes

## Security Architecture

### Defense in Depth

**Layer 1: Network**
- HTTPS only (TLS 1.3)
- CORS policies
- Rate limiting (Upstash)

**Layer 2: Application**
- Input validation (Zod)
- XSS protection (React)
- CSRF tokens

**Layer 3: Database**
- Row Level Security (RLS)
- Prepared statements
- Encrypted at rest

**Layer 4: Authentication**
- JWT with short expiry
- Refresh token rotation
- MFA support (future)

### Data Privacy

**PII Handling**:
- Customer data encrypted
- Payment info tokenized
- GDPR-compliant deletion

**Audit Logging**:
- All mutations logged
- User actions tracked
- Retention: 1 year

## Monitoring & Observability

### Metrics

**Application**:
- Request count, latency
- Error rate, stack traces
- Memory usage, CPU

**Database**:
- Query performance
- Connection pool usage
- Replication lag

**Business**:
- Orders per minute
- Revenue trends
- Popular products

### Tools

- **Vercel Analytics** - Web vitals, performance
- **Supabase Logs** - Database queries, errors
- **Sentry** - Error tracking (future)
- **LogRocket** - Session replay (future)

## Disaster Recovery

### Backup Strategy

**Database**:
- Automated daily backups (Supabase)
- Point-in-Time Recovery (PITR)
- Retention: 30 days

**Application**:
- Git version control
- Vercel deployment history
- Rollback in < 1 minute

### High Availability

**Database**: 99.9% uptime SLA (Supabase)
**Application**: 99.99% uptime (Vercel Edge)
**CDN**: Global distribution, automatic failover

## Future Architecture Evolution

### Phase 2: Microservices

Break monolith into:
- Order Service
- Payment Service
- Inventory Service
- Analytics Service
- Notification Service

**Communication**: Event-driven (RabbitMQ / Kafka)

### Phase 3: Multi-region

- Regional databases
- Data replication
- Geo-routing
- CDN optimization

### Phase 4: Mobile Apps

- React Native apps
- GraphQL API
- Offline-first architecture
- Background sync

## Development Workflow

### Git Strategy

**Branches**:
- `main` - Production
- `staging` - Pre-production
- `feature/*` - New features
- `fix/*` - Bug fixes

**CI/CD**:
- GitHub Actions
- Automated tests on PR
- Deploy preview on push
- Production deploy on merge

### Environment Strategy

- **Development**: Local + Supabase dev branch
- **Staging**: Vercel preview + Supabase staging
- **Production**: Vercel production + Supabase production

## Conclusion

Orderly is built with modern best practices for scalability, security, and maintainability. The architecture supports thousands of concurrent users while maintaining sub-second response times and real-time updates across all interfaces.
