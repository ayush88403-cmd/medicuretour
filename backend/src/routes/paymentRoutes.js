import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  createPublicCheckoutOrder,
  getPublicQuotationSummary,
  verifyPayment,
} from '../controllers/paymentController.js';
import { validate } from '../middleware/validate.js';
import {
  createPublicOrderSchema,
  publicQuotationLookupSchema,
  verifyPaymentSchema,
} from '../validators/paymentValidator.js';

const router = express.Router();

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

router.get(
  '/quotation-summary',
  paymentLimiter,
  validate({ query: publicQuotationLookupSchema }),
  getPublicQuotationSummary
);

router.post(
  '/orders',
  paymentLimiter,
  validate({ body: createPublicOrderSchema }),
  createPublicCheckoutOrder
);

router.post(
  '/verify',
  paymentLimiter,
  validate({ body: verifyPaymentSchema }),
  verifyPayment
);

export default router;
