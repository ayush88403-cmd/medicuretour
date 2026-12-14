import express from 'express';
import { handleRazorpayWebhook } from '../controllers/paymentController.js';

const router = express.Router();

// Raw body preserved strictly for Razorpay HMAC-SHA256 webhook verification; never behind JWT
router.post(
  '/razorpay',
  express.raw({ type: 'application/json', limit: '1mb' }),
  handleRazorpayWebhook
);

export default router;
