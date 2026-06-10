import express from 'express';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';
import { authRateLimiter } from '../middleware/security.js';
import { getProductReviews, createReview, deleteReview } from '../controllers/review.controller.js';

const router = express.Router();

router.get('/product/:productId', authRateLimiter, getProductReviews);
router.post('/product/:productId', authMiddleware, authRateLimiter, createReview);
router.delete('/product/:productId/review/:reviewId', authMiddleware, deleteReview);

export default router;
