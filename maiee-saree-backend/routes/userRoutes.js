const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');
const { requireAuth } = require('../middlewares/auth');

router.get('/profile', requireAuth, userController.getProfile);
router.put('/profile', requireAuth, userController.updateProfile);

router.get('/addresses', requireAuth, userController.getAddresses);
router.post('/addresses', requireAuth, userController.addAddress);
router.put('/addresses/:id', requireAuth, userController.updateAddress);
router.delete('/addresses/:id', requireAuth, userController.deleteAddress);
router.put('/addresses/:id/default', requireAuth, userController.setDefaultAddress);

router.get('/wishlist', requireAuth, userController.getWishlist);
router.post('/wishlist/:productId', requireAuth, userController.addWishlistItem);
router.delete('/wishlist/:productId', requireAuth, userController.removeWishlistItem);
router.post('/wishlist/:productId/move-to-cart', requireAuth, userController.moveWishlistItemToCart);

module.exports = router;
