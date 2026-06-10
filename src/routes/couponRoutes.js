import express from 'express';
import { adminMiddleware } from '../middleware/auth.js';
import { csrfProtection } from '../middleware/security.js';
import { getAllCoupons, createCoupon, updateCoupon, deleteCoupon, validateCoupon } from '../controllers/coupon.controller.js';

const router = express.Router();

router.post('/validate', validateCoupon);
router.get('/admin/all', adminMiddleware, getAllCoupons);
router.post('/admin/', adminMiddleware, csrfProtection, createCoupon);
router.put('/admin/:id', adminMiddleware, csrfProtection, updateCoupon);
router.delete('/admin/:id', adminMiddleware, csrfProtection, deleteCoupon);

export default router;
