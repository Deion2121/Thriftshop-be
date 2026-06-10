import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { getWishlist, addWishlistItem, removeWishlistItem, clearUserWishlist } from '../controllers/wishlist.controller.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', getWishlist);
router.post('/', addWishlistItem);
router.delete('/product/:productId', removeWishlistItem);
router.delete('/', clearUserWishlist);

export default router;
