const express = require('express');
const router = express.Router();

const couponController = require('../controllers/couponController');
const { requireAdmin } = require('../middlewares/auth');

router.get('/', couponController.getCoupons);
router.post('/', requireAdmin, couponController.createCoupon);
router.put('/:code', requireAdmin, couponController.updateCoupon);
router.delete('/:code', requireAdmin, couponController.deleteCoupon);

module.exports = router;
