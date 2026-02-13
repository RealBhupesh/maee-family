const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// MIDDLEWARE
app.use(express.json());
app.use(
  cors({
    origin: [FRONTEND_URL, 'http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
  }),
);


// Import Routes
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const tagRoutes = require('./routes/tagRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const adminRoutes = require('./routes/adminRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const cartRoutes = require('./routes/cartRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const couponRoutes = require('./routes/couponRoutes');

// Use Routes
// Legacy routes
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// v1 routes
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/tags', tagRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/delivery', deliveryRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/cart', cartRoutes);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/coupons', couponRoutes);

// ROUTES
app.get('/', (req, res) => {
  res.send('Maiee Saree Backend is running');
});

app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({ success: true, status: 'ok' });
});

app.use((err, _req, res, _next) => {
  if (!err) return res.status(500).json({ success: false, error: 'Unknown error' });
  return res.status(500).json({ success: false, error: err.message || 'Server error' });
});

function startServer() {
  const PORT = process.env.PORT || 5001;
  return app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
