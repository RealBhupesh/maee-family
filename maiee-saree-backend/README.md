# Maiee Saree Backend

Express + Supabase backend for Maiee Sarees with:

- `v1` API routes (`/api/v1/*`) and legacy compatibility routes (`/api/products`, `/api/orders`)
- Product catalog with variants, tags, featured/new-arrivals endpoints
- Auth + user profile + address book + wishlist
- Cart with coupon application and computed totals
- Checkout + order lifecycle with stock deduction and cancellation restore
- Mock payment gateway and delivery tracking timeline
- Reviews flow with moderation
- Admin routes for products/tags/orders/payments/delivery/reviews/coupons

## Run

1. Create `.env`:

```env
SUPABASE_URL=...
SUPABASE_KEY=...
PORT=5001
FRONTEND_URL=http://localhost:3000
MOCK_PAYMENT_SUCCESS_RATE=0.9
MOCK_DELIVERY_AUTO_ADVANCE=true
MOCK_DELIVERY_SPEED_MINUTES=2
ADMIN_SECRET=change-me-if-you-need-admin-signup
```

2. Install + start:

```bash
npm install
npm run start
```

## Important files

- `server.js` - app bootstrap + route mounts
- `controllers/` - business logic
- `routes/` - API endpoints
- `middlewares/` - auth and role guards
- `utils/` - shared runtime/catalog/order/auth helpers
- `data/runtime-store.json` - persistent runtime state for auth/cart/wishlist/tags/orders/payments/delivery/reviews/coupons
