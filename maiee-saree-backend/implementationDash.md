# Maiee Sarees Backend Implementation Dashboard

## Status

- [x] Foundation: Express server, Supabase integration, shared runtime persistence
- [x] Product catalog: list, details, featured, new arrivals, category products
- [x] Tag system: list, product-by-tag, attach/remove tags, admin create/delete tags
- [x] Auth: register, login, refresh, logout, forgot/reset password, me
- [x] Users: profile, addresses CRUD/default, wishlist CRUD, move wishlist item to cart
- [x] Cart: add/update/remove/clear, apply/remove coupon, totals
- [x] Checkout & orders: checkout, place order, list orders, order details, cancel, return request
- [x] Mock payments: initiate, confirm (success/failure simulation), refund
- [x] Mock delivery: status, timeline, admin advance/set status
- [x] Reviews: product reviews, submit/edit/delete own review, admin approve/delete
- [x] Admin APIs: dashboard, order stats, status updates, product management, tags, reviews, coupons, delivery, refunds

## Implemented API Surface

### Auth

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `POST /api/v1/auth/forgot-password`
- `POST /api/v1/auth/reset-password`
- `GET /api/v1/auth/me`

### Products / Tags / Categories

- `GET /api/v1/products`
- `GET /api/v1/products/:slug`
- `GET /api/v1/products/featured`
- `GET /api/v1/products/new-arrivals`
- `GET /api/v1/products/category/:slug`
- `GET /api/v1/categories`
- `GET /api/v1/categories/:slug/products`
- `GET /api/v1/tags`
- `GET /api/v1/tags/:slug/products`

### Product Reviews

- `GET /api/v1/products/:id/reviews`
- `POST /api/v1/products/:id/reviews`
- `PUT /api/v1/reviews/:id`
- `DELETE /api/v1/reviews/:id`

### Cart

- `GET /api/v1/cart`
- `POST /api/v1/cart/items`
- `PUT /api/v1/cart/items/:itemId`
- `DELETE /api/v1/cart/items/:itemId`
- `DELETE /api/v1/cart`
- `POST /api/v1/cart/apply-coupon`
- `DELETE /api/v1/cart/coupon`

### Orders

- `POST /api/v1/orders/checkout`
- `POST /api/orders` (legacy place order)
- `GET /api/v1/orders`
- `GET /api/v1/orders/:orderRef`
- `POST /api/v1/orders/:orderRef/cancel`
- `POST /api/v1/orders/:orderRef/return`

### Payments / Delivery

- `POST /api/v1/payments/initiate`
- `POST /api/v1/payments/confirm`
- `GET /api/v1/payments/:id`
- `GET /api/v1/delivery/:orderId`
- `GET /api/v1/delivery/:orderId/timeline`

### Users

- `GET /api/v1/users/profile`
- `PUT /api/v1/users/profile`
- `GET /api/v1/users/addresses`
- `POST /api/v1/users/addresses`
- `PUT /api/v1/users/addresses/:id`
- `DELETE /api/v1/users/addresses/:id`
- `PUT /api/v1/users/addresses/:id/default`
- `GET /api/v1/users/wishlist`
- `POST /api/v1/users/wishlist/:productId`
- `DELETE /api/v1/users/wishlist/:productId`
- `POST /api/v1/users/wishlist/:productId/move-to-cart`

### Coupons

- `GET /api/v1/coupons`
- `POST /api/v1/coupons` (admin)
- `PUT /api/v1/coupons/:code` (admin)
- `DELETE /api/v1/coupons/:code` (admin)

### Admin

- `GET /api/v1/admin/dashboard`
- `GET /api/v1/admin/orders`
- `GET /api/v1/admin/orders/stats`
- `PUT /api/v1/admin/orders/:id/status`
- `POST /api/v1/admin/products`
- `PUT /api/v1/admin/products/:id`
- `DELETE /api/v1/admin/products/:id`
- `PATCH /api/v1/admin/products/:id/stock`
- `POST /api/v1/admin/products/:id/tags`
- `DELETE /api/v1/admin/products/:id/tags/:tagId`
- `POST /api/v1/admin/tags`
- `DELETE /api/v1/admin/tags/:id`
- `POST /api/v1/admin/payments/:id/refund`
- `POST /api/v1/admin/delivery/:orderId/advance`
- `POST /api/v1/admin/delivery/:orderId/status`
- `GET /api/v1/admin/reviews`
- `POST /api/v1/admin/reviews/:id/approve`
- `DELETE /api/v1/admin/reviews/:id`
- `GET /api/v1/admin/coupons`
- `POST /api/v1/admin/coupons`
- `PUT /api/v1/admin/coupons/:code`
- `DELETE /api/v1/admin/coupons/:code`

## Notes

- Primary relational data (`products`, `product_variants`, `orders`, `order_items`) uses Supabase.
- Runtime modules (`auth sessions`, `tags map`, `payments`, `delivery`, `wishlist`, `cart`, `addresses`, `coupons`, `reviews`) persist in `data/runtime-store.json`.
- Health endpoint: `GET /api/v1/health`
