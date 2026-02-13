const express = require('express');
const router = express.Router();

const deliveryController = require('../controllers/deliveryController');

router.get('/:orderId', deliveryController.getDeliveryStatus);
router.get('/:orderId/timeline', deliveryController.getDeliveryTimeline);

module.exports = router;
