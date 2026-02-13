# 🪡 Maiee Sarees — Full-Stack Backend Implementation Plan

> **Version:** 1.0.0 | **Classification:** Internal | **Year:** 2025

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Technology Stack](#2-technology-stack)
3. [Database Schema Design](#3-database-schema-design)
4. [Tag System & Client-Side Search](#4-tag-system--client-side-search)
5. [Complete API Endpoint Map](#5-complete-api-endpoint-map)
6. [Full Checkout & Order Flow](#6-full-checkout--order-flow)
7. [Mock Payment Gateway](#7-mock-payment-gateway)
8. [Mock Delivery & Tracking System](#8-mock-delivery--tracking-system)
9. [Admin Dashboard & Management](#9-admin-dashboard--management)
10. [Additional Features](#10-additional-features)
11. [Phased Implementation Roadmap](#11-phased-implementation-roadmap)
12. [Environment Configuration](#12-environment-configuration)
13. [Future Scope & Upgrade Path](#13-future-scope--upgrade-path)

---

## 1. Executive Summary

This document provides a complete, phased implementation plan for the **Maiee Sarees** e-commerce backend — a production-grade system built to serve the platform's growing catalogue of handcrafted and curated sarees. The backend will power all customer-facing and admin-facing operations, from product discovery and cart management to checkout, mock payments, delivery tracking, and beyond.

The system is designed to be **modular, extensible, and easy to manage**. A key differentiator is the **tag-based product search architecture**, which allows the admin to attach rich, expressive metadata tags to every product and enables instant client-side filtering — making product discovery fast and intuitive without additional server round trips.

### Core Design Principles

- **Tag-first discoverability** — every product is searchable by its descriptive tags
- **Order lifecycle integrity** — each order moves through clearly defined, auditable states
- **Admin-first tooling** — a full-featured admin panel for catalogue and order management
- **Mock-safe architecture** — payments and delivery are mocked but designed for easy real integration
- **Stateless REST API** — clean, versioned endpoints consumable by any frontend

---

## 2. Technology Stack

### 2.1 Recommended Stack

| Layer | Technology | Rationale |
|---|---|---|
| Runtime | Node.js (v20 LTS) | Fast I/O, huge ecosystem, JSON-native |
| Framework | Express.js 5 / Fastify | Lightweight, well-documented, easy to extend |
| Database | PostgreSQL 16 | Relational integrity for orders, JSONB for tags |
| ORM | Prisma ORM | Type-safe queries, excellent migration tooling |
| Auth | JWT + Refresh Tokens | Stateless, scalable, easy to implement |
| File Storage | Cloudinary / AWS S3 | CDN-backed image hosting for product photos |
| Cache | Redis (optional Phase 2) | Session store, cart cache, rate limiting |
| Search | Client-side tag filter | Tags pre-loaded; zero search-backend overhead |
| Mock Payments | Custom Mock Gateway | Simulates Razorpay/Stripe; swappable later |
| Mock Delivery | Custom Status Engine | Simulates shipper states; easily replaced |
| Validation | Zod | Schema validation for all API inputs |
| API Docs | Swagger / OpenAPI 3.0 | Auto-generated from route annotations |
| Email | Nodemailer + Mailtrap | Mock SMTP for dev; real SMTP in production |
| Deployment | Docker + Railway / Render | Containerized, one-command deploy |

### 2.2 Project Structure

```
maiee-sarees-backend/
├── src/
│   ├── config/          # env, db, cloudinary, mail config
│   ├── modules/
│   │   ├── auth/        # register, login, refresh, logout
│   │   ├── users/       # profile, address book
│   │   ├── products/    # CRUD, tag management, image upload
│   │   ├── categories/  # category tree
│   │   ├── tags/        # global tag registry
│   │   ├── cart/        # add, remove, update, clear
│   │   ├── orders/      # place, view, cancel, admin manage
│   │   ├── payments/    # mock gateway integration
│   │   ├── delivery/    # mock shipment tracker
│   │   ├── reviews/     # product ratings & comments
│   │   ├── wishlist/    # save for later
│   │   ├── coupons/     # promo codes
│   │   └── admin/       # dashboard stats, bulk ops
│   ├── middlewares/     # auth, error handler, rate limiter
│   ├── utils/           # helpers, mailer, slugify
│   └── app.js
├── prisma/
│   ├── schema.prisma
│   └── seed.js
├── docker-compose.yml
└── .env.example
```

---

## 3. Database Schema Design

The schema is designed around the **product–tag relationship** as a first-class citizen. Products carry an array of normalized tags stored in a join table, and the API exports the full tag set with each catalogue response so the frontend can filter entirely client-side.

### 3.1 Core Entity Relationships

| Entity | Relationships | Notes |
|---|---|---|
| User | has many: Orders, Cart, Addresses, Reviews, Wishlist | Customers and Admins |
| Product | belongs to Category; has many Tags, Images, CartItems, OrderItems, Reviews | Core entity |
| Tag | many-to-many with Product via ProductTag | Searchable metadata |
| Category | self-referential (parent/children) | Hierarchical tree |
| Cart | belongs to User; has many CartItems | 1 active cart per user |
| CartItem | belongs to Cart and Product | Quantity, variant, price snapshot |
| Order | belongs to User; has many OrderItems, Payment, Delivery | Lifecycle entity |
| OrderItem | belongs to Order and Product | Price snapshot at order time |
| Payment | belongs to Order | Mock gateway record |
| Delivery | belongs to Order | Mock shipment record + status history |
| Review | belongs to User and Product | Rating 1–5, comment, images |
| Coupon | redeemed via Orders | Percentage or flat discount |
| Address | belongs to User | Multiple addresses per user |

### 3.2 Product & Tag Schema (Prisma)

```prisma
model Product {
  id          String        @id @default(cuid())
  name        String
  slug        String        @unique
  description String        @db.Text
  price       Decimal       @db.Decimal(10,2)
  mrp         Decimal       @db.Decimal(10,2)
  stock       Int           @default(0)
  sku         String?       @unique
  isActive    Boolean       @default(true)
  isFeatured  Boolean       @default(false)
  categoryId  String
  category    Category      @relation(fields: [categoryId], references: [id])
  tags        ProductTag[]
  images      ProductImage[]
  cartItems   CartItem[]
  orderItems  OrderItem[]
  reviews     Review[]
  wishlists   Wishlist[]
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt
}

model Tag {
  id        String       @id @default(cuid())
  name      String       @unique   // e.g. 'Banarasi', 'Red', 'Silk', 'Wedding'
  slug      String       @unique
  products  ProductTag[]
}

model ProductTag {
  productId String
  tagId     String
  product   Product  @relation(fields: [productId], references: [id])
  tag       Tag      @relation(fields: [tagId], references: [id])
  @@id([productId, tagId])
}
```

### 3.3 Order Lifecycle Schema

```prisma
model Order {
  id              String        @id @default(cuid())
  orderNumber     String        @unique  // e.g. MS-2025-00042
  userId          String
  user            User          @relation(...)
  status          OrderStatus   @default(PENDING)
  items           OrderItem[]
  payment         Payment?
  delivery        Delivery?
  shippingAddress Json          // snapshot of address at order time
  subtotal        Decimal
  discount        Decimal       @default(0)
  shippingFee     Decimal       @default(0)
  total           Decimal
  couponCode      String?
  notes           String?
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt
}

enum OrderStatus {
  PENDING           // Placed, awaiting payment
  PAYMENT_PENDING   // Payment initiated but not confirmed
  CONFIRMED         // Payment confirmed
  PROCESSING        // Being packed
  SHIPPED           // Handed to courier
  OUT_FOR_DELIVERY
  DELIVERED
  CANCELLED
  RETURN_REQUESTED
  RETURNED
  REFUNDED
}
```

---

## 4. Tag System & Client-Side Search

The tag system is the heart of Maiee Sarees' product discovery experience. Unlike keyword search (which requires server-side full-text indexing), tags are structured metadata that allow **precise, instant filtering entirely in the browser**.

### 4.1 How Tags Work

1. Admin creates or selects tags when adding/editing a product (e.g. `Banarasi`, `Silk`, `Red`, `Wedding`, `Heavy Work`, `Under 5000`)
2. The API sends the complete product catalogue along with all tags in a single JSON payload on page load
3. The frontend maintains a tag filter state. When the user selects tags, the catalogue is filtered client-side — **no server call needed**
4. Tags are normalized (lowercase, slugged) to prevent duplicates like `Silk` and `silk`
5. A global tag registry endpoint allows the frontend to render a tag cloud or filter panel

### 4.2 Suggested Tag Categories for Sarees

| Tag Group | Example Tags |
|---|---|
| Fabric | Silk, Cotton, Georgette, Chiffon, Tussar, Kanjivaram, Banarasi, Chanderi, Linen, Organza |
| Occasion | Wedding, Festive, Casual, Office, Party, Puja, Reception, Engagement |
| Work/Embroidery | Zari Work, Embroidered, Printed, Plain, Heavy Work, Light Work, Block Print, Ikkat |
| Color | Red, Blue, Green, Pink, Golden, Black, White, Multi-Color, Pastel, Navy |
| Region | Banarasi, Kanjeevaram, Paithani, Pochampally, Sambalpuri, Bandhani, Jamdani |
| Price Band | Under 1000, 1000–3000, 3000–7000, 7000–15000, Premium |
| Feature | New Arrival, Best Seller, Limited Edition, Exclusive, Discounted, Featured |

### 4.3 Tag API Endpoints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/v1/tags` | List all tags (for filter panel) | Public |
| GET | `/api/v1/tags/:slug/products` | All products for a tag | Public |
| POST | `/api/v1/admin/tags` | Create a new tag | Admin |
| DELETE | `/api/v1/admin/tags/:id` | Remove unused tag | Admin |
| POST | `/api/v1/admin/products/:id/tags` | Attach tags to product | Admin |
| DELETE | `/api/v1/admin/products/:id/tags/:tagId` | Remove tag from product | Admin |

### 4.4 Client-Side Search Implementation

```js
// Frontend pseudo-code for tag-based filtering
const [products] = useState(fetchedProducts);    // all products from API
const [activeTags, setActiveTags] = useState([]); // selected tags

const filteredProducts = products.filter(product => {
  if (activeTags.length === 0) return true;
  const productTagSlugs = product.tags.map(t => t.slug);

  // AND logic: product must have ALL selected tags
  return activeTags.every(tag => productTagSlugs.includes(tag));

  // OR logic (alternative): product has ANY selected tag
  // return activeTags.some(tag => productTagSlugs.includes(tag));
});

// Combine with text search for a hybrid experience
const searchResults = filteredProducts.filter(p =>
  p.name.toLowerCase().includes(searchQuery.toLowerCase())
);
```

---

## 5. Complete API Endpoint Map

### 5.1 Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/register` | Register new customer account |
| POST | `/api/v1/auth/login` | Login, receive JWT + refresh token |
| POST | `/api/v1/auth/refresh` | Refresh access token |
| POST | `/api/v1/auth/logout` | Invalidate refresh token |
| POST | `/api/v1/auth/forgot-password` | Send password reset email (mock) |
| POST | `/api/v1/auth/reset-password` | Reset password with token |
| GET | `/api/v1/auth/me` | Get current user profile |

### 5.2 Products & Catalogue

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/products` | List all active products (with tags) |
| GET | `/api/v1/products/:slug` | Get single product detail |
| GET | `/api/v1/products/featured` | Get featured products |
| GET | `/api/v1/products/new-arrivals` | Latest 20 products |
| GET | `/api/v1/categories` | List category tree |
| GET | `/api/v1/categories/:slug/products` | Products in a category |
| GET | `/api/v1/tags` | All tags (for filter panel) |
| POST | `/api/v1/admin/products` | Create product with tags |
| PUT | `/api/v1/admin/products/:id` | Update product |
| DELETE | `/api/v1/admin/products/:id` | Soft-delete product |
| POST | `/api/v1/admin/products/:id/images` | Upload product images |
| DELETE | `/api/v1/admin/products/:id/images/:imgId` | Remove product image |

### 5.3 Cart

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/cart` | Get current user's cart |
| POST | `/api/v1/cart/items` | Add item to cart (productId, qty) |
| PUT | `/api/v1/cart/items/:itemId` | Update item quantity |
| DELETE | `/api/v1/cart/items/:itemId` | Remove item from cart |
| DELETE | `/api/v1/cart` | Clear entire cart |
| POST | `/api/v1/cart/apply-coupon` | Apply coupon code to cart |
| DELETE | `/api/v1/cart/coupon` | Remove coupon from cart |

### 5.4 Checkout & Orders

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/orders/checkout` | Create order from cart (initiates payment) |
| GET | `/api/v1/orders` | List current user's orders |
| GET | `/api/v1/orders/:orderNumber` | Order detail with items, payment, delivery |
| POST | `/api/v1/orders/:id/cancel` | Cancel order (if cancellable) |
| POST | `/api/v1/orders/:id/return` | Raise return request |
| GET | `/api/v1/admin/orders` | All orders (filterable by status/date) |
| PUT | `/api/v1/admin/orders/:id/status` | Update order status (admin) |
| GET | `/api/v1/admin/orders/stats` | Order stats for dashboard |

### 5.5 Payments (Mock)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/payments/initiate` | Initiate mock payment for an order |
| POST | `/api/v1/payments/confirm` | Mock confirm: simulate success/failure |
| GET | `/api/v1/payments/:id` | Get payment record |
| POST | `/api/v1/admin/payments/:id/refund` | Issue mock refund |

### 5.6 Delivery (Mock)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/delivery/:orderId` | Get delivery status for order |
| GET | `/api/v1/delivery/:orderId/timeline` | Full status history |
| POST | `/api/v1/admin/delivery/:orderId/advance` | Advance to next delivery stage (admin) |
| POST | `/api/v1/admin/delivery/:orderId/status` | Set specific delivery status |

### 5.7 User Account

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/users/profile` | Get profile |
| PUT | `/api/v1/users/profile` | Update name, phone, etc. |
| GET | `/api/v1/users/addresses` | List saved addresses |
| POST | `/api/v1/users/addresses` | Add new address |
| PUT | `/api/v1/users/addresses/:id` | Edit address |
| DELETE | `/api/v1/users/addresses/:id` | Delete address |
| PUT | `/api/v1/users/addresses/:id/default` | Set as default address |
| GET | `/api/v1/users/wishlist` | Get wishlist |
| POST | `/api/v1/users/wishlist/:productId` | Add to wishlist |
| DELETE | `/api/v1/users/wishlist/:productId` | Remove from wishlist |

### 5.8 Reviews & Ratings

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/products/:id/reviews` | Get reviews for product |
| POST | `/api/v1/products/:id/reviews` | Submit review (must have purchased) |
| PUT | `/api/v1/reviews/:id` | Edit own review |
| DELETE | `/api/v1/reviews/:id` | Delete own review |
| POST | `/api/v1/admin/reviews/:id/approve` | Approve review |
| DELETE | `/api/v1/admin/reviews/:id` | Remove review |

---

## 6. Full Checkout & Order Flow

The checkout flow is the most critical path in the application. It must handle inventory validation, price integrity, coupon application, mock payment processing, and order confirmation **atomically**.

### 6.1 Step-by-Step Flow

1. Customer browses the catalogue and filters products by tags (client-side, zero latency)
2. Customer clicks **Add to Cart** → `POST /cart/items` validates product is active and in stock
3. Customer views cart → `GET /cart` returns items with current prices and applied discounts
4. Customer applies coupon (optional) → `POST /cart/apply-coupon` validates and stores discount
5. Customer proceeds to checkout → `GET /users/addresses` shows saved addresses; can add new
6. Customer reviews order summary (items, subtotal, shipping, discount, total) → frontend renders
7. Customer clicks **Place Order** → `POST /orders/checkout`
8. **[Server]** Validates all items still in stock at current prices
9. **[Server]** Creates Order record (`status: PENDING`), snapshots item prices and shipping address
10. **[Server]** Decrements product stock for each item
11. **[Server]** Returns order ID and mock payment session
12. Customer sees mock payment screen (card / UPI / wallet options)
13. Customer "pays" → `POST /payments/confirm` (mock: 90% success, 10% failure simulation)
14. **[Server]** Updates Order status to `CONFIRMED` on success; `PAYMENT_FAILED` on failure
15. **[Server]** Creates Delivery record (`status: PROCESSING`) and triggers mock shipment
16. **[Server]** Sends order confirmation email (mock via Mailtrap)
17. Customer redirected to Order Confirmation page showing order number and delivery timeline
18. Customer can track delivery via `GET /delivery/:orderId` → shows mock status updates

### 6.2 Checkout Request & Response

```json
// POST /api/v1/orders/checkout
{
  "addressId": "addr_abc123",
  "deliveryNotes": "Ring doorbell",
  "couponCode": "FIRST10"
}

// Response: 201 Created
{
  "orderId": "ord_xyz789",
  "orderNumber": "MS-2025-00042",
  "total": 4299.00,
  "paymentSession": {
    "sessionId": "pay_sess_abc",
    "expiresAt": "2025-01-01T10:15:00Z",
    "methods": ["card", "upi", "netbanking", "wallet"]
  }
}
```

---

## 7. Mock Payment Gateway

The mock payment gateway simulates a real payment processor (like Razorpay or Stripe) without any actual money movement. It is designed so that the **entire payment module can be swapped for a real gateway with minimal code changes** — only the gateway adapter needs to be replaced.

### 7.1 Mock Gateway Behaviour

| Scenario | Trigger | Outcome |
|---|---|---|
| Success | Any valid card/UPI input | Payment confirmed, order moves to `CONFIRMED` |
| Generic Failure | Card number ending in `0000` | Payment failed, order stays `PAYMENT_PENDING` |
| Insufficient Funds | Card number ending in `1111` | Specific failure code returned |
| Timeout | Add `?simulate=timeout` param | Request hangs 30s, then fails |
| Refund | Admin `POST /payments/:id/refund` | Payment status set to `REFUNDED` |
| Partial Refund | Admin with `{ amount }` body | Partial refund amount recorded |

### 7.2 Payment States

```prisma
enum PaymentStatus {
  PENDING         // Initiated, user on payment screen
  PROCESSING      // User submitted, awaiting mock confirmation
  SUCCESS         // Mock confirmed
  FAILED          // Mock rejected
  CANCELLED       // User cancelled on payment screen
  REFUND_PENDING  // Refund initiated by admin
  REFUNDED        // Refund complete
  PARTIAL_REFUND  // Partial refund applied
}
```

> 📌 **Note:** When integrating a real gateway like Razorpay, only the `PaymentService` class needs to be replaced. The `Order` and `Payment` models remain unchanged, ensuring a clean upgrade path.

---

## 8. Mock Delivery & Tracking System

The delivery module simulates the full lifecycle of a courier shipment. Each order gets a delivery record with a mock AWB (Air Waybill) number and progresses through realistic stages with timestamps.

### 8.1 Delivery States

| State | Description | Auto / Manual |
|---|---|---|
| `PROCESSING` | Order confirmed, being packed at warehouse | Auto on order confirm |
| `READY_TO_SHIP` | Packed, awaiting courier pickup | Auto after 2 min (mock) |
| `PICKED_UP` | Courier collected the parcel | Auto after 5 min (mock) |
| `IN_TRANSIT` | In courier network | Auto after 10 min (mock) |
| `AT_HUB` | Arrived at local hub | Admin or auto |
| `OUT_FOR_DELIVERY` | With delivery agent | Admin or auto |
| `DELIVERED` | Delivered to customer | Admin confirms |
| `FAILED_DELIVERY` | Delivery attempt failed | Admin marks |
| `RETURN_IN_TRANSIT` | Being returned to warehouse | Admin triggers |
| `RETURNED` | Returned to warehouse | Admin confirms |

### 8.2 Mock Auto-Advance Schedule

In development/demo mode, a background job automatically advances delivery status to simulate real-time tracking. Admin can also manually advance stages.

```
PROCESSING       → READY_TO_SHIP      after  2 minutes
READY_TO_SHIP    → PICKED_UP          after  5 minutes
PICKED_UP        → IN_TRANSIT         after 10 minutes
IN_TRANSIT       → AT_HUB             after 20 minutes
AT_HUB           → OUT_FOR_DELIVERY   after 30 minutes
OUT_FOR_DELIVERY → DELIVERED          after 45 minutes
```

### 8.3 Delivery Tracking Response

```json
// GET /api/v1/delivery/:orderId/timeline
{
  "awbNumber": "MS1234567890",
  "carrier": "MockExpress",
  "estimatedDelivery": "2025-01-05",
  "currentStatus": "IN_TRANSIT",
  "timeline": [
    { "status": "PROCESSING",  "time": "2025-01-01T10:00:00Z", "note": "Order received" },
    { "status": "PICKED_UP",   "time": "2025-01-02T09:30:00Z", "note": "Picked up by MockExpress" },
    { "status": "IN_TRANSIT",  "time": "2025-01-02T14:00:00Z", "note": "In transit to Mumbai Hub" }
  ]
}
```

---

## 9. Admin Dashboard & Management

### 9.1 Admin Capabilities

| Module | Admin Actions |
|---|---|
| Products | Create/Edit/Delete products, upload images, assign tags, set featured/active flags |
| Tags | Create/rename/delete tags; view tag usage count |
| Categories | Create nested categories, reorder, deactivate |
| Orders | View all orders, filter by status/date, update status, add internal notes |
| Payments | View payment records, issue refunds, view failed payments |
| Delivery | Advance delivery stages, mark as delivered or failed, trigger return |
| Customers | View customer list, order history, disable accounts |
| Reviews | Approve/reject reviews, delete spam |
| Coupons | Create time-limited/usage-limited coupons, view redemptions |
| Dashboard | Real-time stats: revenue, orders today, low stock alerts, top products |

### 9.2 Admin Dashboard Stats API

```json
// GET /api/v1/admin/dashboard
{
  "today": {
    "revenue": 24500,
    "orders": 8,
    "newCustomers": 3
  },
  "month": {
    "revenue": 185000,
    "orders": 62
  },
  "inventory": {
    "totalProducts": 145,
    "lowStock": 12,
    "outOfStock": 3
  },
  "topProducts": [ "..." ],
  "recentOrders": [ "..." ],
  "ordersByStatus": { "CONFIRMED": 12, "SHIPPED": 8, "DELIVERED": 35 }
}
```

### 9.3 Product Insertion with Tags (Admin)

```json
// POST /api/v1/admin/products
// Content-Type: multipart/form-data
{
  "name": "Royal Banarasi Silk Saree",
  "description": "Hand-woven Banarasi with gold zari...",
  "price": 8999,
  "mrp": 12000,
  "stock": 15,
  "sku": "MS-BNR-001",
  "categoryId": "cat_silk",
  "tags": ["Banarasi", "Silk", "Wedding", "Zari Work", "Red", "Heavy Work"],
  "isFeatured": true,
  "isActive": true,
  "images": ["<file1>", "<file2>", "<file3>"]
}
// Tags can be existing tag IDs or new tag names.
// Server creates missing tags automatically.
```

---

## 10. Additional Features

### 10.1 Wishlist
- Users can save products to wishlist without adding to cart
- `GET /users/wishlist` returns wishlisted products with current price and stock status
- **"Move to Cart"** action: removes from wishlist and adds to cart in one request
- Wishlisted products that go on sale can trigger notifications (Phase 2)

### 10.2 Coupon & Discount Engine

| Coupon Type | Example | Behaviour |
|---|---|---|
| Flat Discount | `SAVE200` | Deducts fixed amount from cart total |
| Percentage | `FIRST10` | Deducts X% up to a max cap |
| Free Shipping | `FREESHIP` | Zeroes out shipping fee |
| First Order | `WELCOME` | Valid only if user has 0 previous orders |
| Min Order | `MIN999` | Only applicable if cart total >= threshold |

### 10.3 Review & Rating System
- Only users who have purchased and **received** the product can leave a review
- Reviews include: star rating (1–5), written comment, optional images
- Admin moderation: reviews are approved before showing publicly
- Product average rating is cached and updated on each new approved review
- Review summary: `{ average: 4.3, total: 87, breakdown: { 5: 52, 4: 20, 3: 10, 2: 3, 1: 2 } }`

### 10.4 Inventory Management
- Stock is decremented **atomically** when an order is placed (database transaction)
- Stock is restored if payment fails or order is cancelled before processing
- Admin receives low-stock alerts (configurable threshold, default: 5 units)
- Out-of-stock products are automatically marked inactive in listing
- Admin can update stock at any time via `PATCH /admin/products/:id/stock`

### 10.5 Email Notifications (Mock via Mailtrap)

| Trigger | Email Sent |
|---|---|
| User Registration | Welcome email with account verification link |
| Order Placed | Order confirmation with itemized receipt |
| Payment Confirmed | Payment success with order summary |
| Payment Failed | Payment failure with retry link |
| Order Shipped | Shipment notification with mock AWB number |
| Order Delivered | Delivery confirmation with review request |
| Return Approved | Return approval with pickup schedule |
| Refund Initiated | Refund confirmation with expected credit time |
| Password Reset | Password reset link (expires in 1 hour) |

### 10.6 Security & Middleware
- JWT auth with short-lived access tokens (15 min) and refresh tokens (7 days)
- Role-based access control: `CUSTOMER` vs `ADMIN` with middleware guards
- Input validation on all endpoints using **Zod** schemas
- Rate limiting: 100 req/15 min per IP on public routes; 10 on auth routes
- `Helmet.js` for HTTP security headers (XSS, CSRF, content-type sniffing)
- CORS configured for frontend domains only
- SQL injection protection via Prisma's parameterized queries
- File upload validation: type (jpg/png/webp only), size (max 5MB per image)

---

## 11. Phased Implementation Roadmap

### Phase 1 — Foundation (Week 1–2)

| Task | Priority | Est. Days |
|---|---|---|
| Project setup: Node, Express, Prisma, PostgreSQL, Docker | Critical | 1 |
| Database schema design and migrations | Critical | 1 |
| Auth module: register, login, JWT, refresh token | Critical | 2 |
| User profile and address management | High | 1 |
| Category and Tag CRUD (admin) | High | 1 |
| Product CRUD with tag assignment and image upload | Critical | 2 |
| Seed script with 20 sample sarees and tags | High | 1 |

### Phase 2 — Cart & Checkout (Week 3)

| Task | Priority | Est. Days |
|---|---|---|
| Cart module: add, update, remove, clear, coupon | Critical | 2 |
| Checkout flow with inventory validation | Critical | 2 |
| Mock payment gateway (initiate, confirm, fail, refund) | Critical | 1 |
| Order creation with price snapshot and stock decrement | Critical | 2 |

### Phase 3 — Post-Order (Week 4)

| Task | Priority | Est. Days |
|---|---|---|
| Mock delivery module with status progression | High | 2 |
| Order status management (admin + auto) | High | 1 |
| Email notification system (Nodemailer + Mailtrap) | Medium | 1 |
| Review and rating module with moderation | Medium | 2 |
| Wishlist module | Medium | 1 |

### Phase 4 — Admin & Polish (Week 5)

| Task | Priority | Est. Days |
|---|---|---|
| Admin dashboard stats endpoint | High | 1 |
| Coupon engine (multiple types) | Medium | 2 |
| Inventory management and low-stock alerts | High | 1 |
| Swagger / OpenAPI documentation | High | 1 |
| Rate limiting, security hardening, input validation | Critical | 1 |
| Dockerization and environment configuration | High | 1 |
| Testing: unit + integration tests for critical paths | High | 2 |

> 📌 **Total estimated timeline:** 5 weeks for a single developer. Parallel development with the frontend team can compress this to ~3 weeks for core flows.

---

## 12. Environment Configuration

```env
# .env.example — Maiee Sarees Backend

# App
NODE_ENV=development
PORT=4000
API_BASE_URL=http://localhost:4000
FRONTEND_URL=http://localhost:3000

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/maiee_sarees

# Auth
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=another-super-secret-key
REFRESH_TOKEN_EXPIRES_IN=7d

# Image Storage (Cloudinary)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Email (Mailtrap for mock)
SMTP_HOST=sandbox.smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=your-mailtrap-user
SMTP_PASS=your-mailtrap-pass
EMAIL_FROM=noreply@maieesarees.com

# Mock settings
MOCK_PAYMENT_SUCCESS_RATE=0.9     # 90% success rate
MOCK_DELIVERY_AUTO_ADVANCE=true   # Auto-advance delivery stages
MOCK_DELIVERY_SPEED_MINUTES=2     # Minutes per stage in dev
```

---

## 13. Future Scope & Upgrade Path

| Feature | Description | When to Add |
|---|---|---|
| Real Payments | Replace mock with Razorpay or Stripe SDK — only adapter changes | Phase 5 |
| Real Delivery | Integrate Shiprocket / Delhivery API for live tracking | Phase 5 |
| Redis Cache | Cache catalogue and tag data; speed up reads significantly | Phase 4+ |
| Full-Text Search | Add PostgreSQL FTS or Meilisearch for name/description search | Phase 5 |
| SMS Notifications | Twilio / MSG91 for OTP and order updates | Phase 5 |
| Product Variants | Size/colour variants with independent stock | Phase 5 |
| Analytics | Revenue charts, conversion funnel, top categories | Phase 6 |
| Customer Loyalty | Points-based rewards program | Phase 6 |
| WhatsApp Bot | Order tracking and notifications via WhatsApp | Phase 6 |
| Multi-Vendor | Allow multiple sellers on the platform | Phase 7 |

---

*मैए साड़ीज़ — Weaving Tradition, Crafting Technology*
