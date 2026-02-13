const express = require('express');
const router = express.Router();

const {
  placeOrder,
  checkoutOrder,
  getMyOrders,
  getOrderByRef,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  getOrderStats,
  getAdminDashboard,
  requestReturn,
} = require('../controllers/ordersController');
const { optionalAuth, requireAuth, requireAdmin } = require('../middlewares/auth');

// Legacy public endpoint
router.post('/', optionalAuth, placeOrder);

// v1-style public endpoints
router.post('/checkout', optionalAuth, checkoutOrder);
router.get('/', optionalAuth, getMyOrders);

// Legacy admin endpoints
router.get('/admin', requireAdmin, getAllOrders);
router.get('/stats', requireAdmin, getOrderStats);
router.put('/:id/status', requireAdmin, updateOrderStatus);

// v1 admin endpoints
router.get('/admin/all', requireAdmin, getAllOrders);
router.get('/admin/stats', requireAdmin, getOrderStats);
router.get('/admin/dashboard', requireAdmin, getAdminDashboard);
router.put('/admin/:id/status', requireAdmin, updateOrderStatus);

router.get('/:orderRef', optionalAuth, getOrderByRef);
router.post('/:orderRef/cancel', requireAuth, cancelOrder);
router.post('/:orderRef/return', requireAuth, requestReturn);

module.exports = router;
