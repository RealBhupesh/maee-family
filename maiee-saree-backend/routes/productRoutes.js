const express = require('express');
const router = express.Router();

const productController = require('../controllers/productController');
const reviewController = require('../controllers/reviewController');
const { requireAuth, requireAdmin } = require('../middlewares/auth');
const upload = require('../config/multer');

router.get('/', productController.getAllProducts);
router.get('/featured', productController.getFeaturedProducts);
router.get('/new-arrivals', productController.getNewArrivals);
router.get('/category/:slug', productController.getProductsByCategory);
router.get('/:id/reviews', reviewController.getProductReviews);
router.post('/:id/reviews', requireAuth, reviewController.submitReview);
router.get('/:slug', productController.getProductBySlug);

router.post('/', requireAdmin, upload.array('image', 5), productController.createProduct);
router.put('/:id', requireAdmin, upload.array('image', 5), productController.updateProduct);
router.patch('/:id/stock', requireAdmin, productController.patchProductStock);
router.delete('/:id', requireAdmin, productController.deleteProduct);

router.post('/:id/tags', requireAdmin, productController.attachTagsToProduct);
router.delete('/:id/tags/:tagId', requireAdmin, productController.removeTagFromProduct);

module.exports = router;

