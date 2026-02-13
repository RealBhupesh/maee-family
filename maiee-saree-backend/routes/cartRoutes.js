const express = require('express');
const router = express.Router();

const cartController = require('../controllers/cartController');
const { requireAuth } = require('../middlewares/auth');

router.get('/', requireAuth, cartController.getCart);
router.post('/items', requireAuth, cartController.addCartItem);
router.put('/items/:itemId', requireAuth, cartController.updateCartItem);
router.delete('/items/:itemId', requireAuth, cartController.removeCartItem);
router.delete('/', requireAuth, cartController.clearCart);
router.post('/apply-coupon', requireAuth, cartController.applyCoupon);
router.delete('/coupon', requireAuth, cartController.removeCoupon);

module.exports = router;
