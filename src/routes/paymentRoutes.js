import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { createPaymentIntentHandler } from '../controllers/payment.controller.js';

const router = express.Router();

router.post('/create-payment-intent', authMiddleware, createPaymentIntentHandler);

export default router;
