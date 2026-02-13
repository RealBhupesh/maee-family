const express = require('express');
const router = express.Router();

const upload = require('../config/multer');
const productController = require('../controllers/productController');
const tagController = require('../controllers/tagController');
const paymentController = require('../controllers/paymentController');
const deliveryController = require('../controllers/deliveryController');
const ordersController = require('../controllers/ordersController');
const reviewController = require('../controllers/reviewController');
const couponController = require('../controllers/couponController');
const { requireAuth, requireAdmin } = require('../middlewares/auth');

router.use(requireAuth, requireAdmin);

router.get('/orders', ordersController.getAllOrders);
router.get('/orders/stats', ordersController.getOrderStats);
router.put('/orders/:id/status', ordersController.updateOrderStatus);
router.get('/dashboard', ordersController.getAdminDashboard);

router.post('/products', upload.array('image', 5), productController.createProduct);
router.put('/products/:id', upload.array('image', 5), productController.updateProduct);
router.delete('/products/:id', productController.deleteProduct);
router.patch('/products/:id/stock', productController.patchProductStock);
router.post('/products/:id/tags', productController.attachTagsToProduct);
router.delete('/products/:id/tags/:tagId', productController.removeTagFromProduct);

router.post('/tags', tagController.createTag);
router.delete('/tags/:id', tagController.deleteTag);

router.post('/payments/:id/refund', paymentController.refundPayment);

router.post('/delivery/:orderId/advance', deliveryController.advanceDeliveryStatus);
router.post('/delivery/:orderId/status', deliveryController.setDeliveryStatusByAdmin);

router.get('/reviews', reviewController.getAllReviewsForAdmin);
router.post('/reviews/:id/approve', reviewController.approveReview);
router.delete('/reviews/:id', reviewController.deleteReviewByAdmin);

router.get('/coupons', couponController.getCoupons);
router.post('/coupons', couponController.createCoupon);
router.put('/coupons/:code', couponController.updateCoupon);
router.delete('/coupons/:code', couponController.deleteCoupon);

module.exports = router;
