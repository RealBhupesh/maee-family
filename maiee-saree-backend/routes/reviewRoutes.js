const express = require('express');
const router = express.Router();

const reviewController = require('../controllers/reviewController');
const { requireAuth } = require('../middlewares/auth');

router.put('/:id', requireAuth, reviewController.updateReview);
router.delete('/:id', requireAuth, reviewController.deleteOwnReview);

module.exports = router;
