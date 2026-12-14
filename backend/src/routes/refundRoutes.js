import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  createPatientRefundRequest,
  getPatientRefundStatus,
  previewPatientRefund,
} from '../controllers/refundController.js';
import { validate } from '../middleware/validate.js';
import {
  patientRefundCreateSchema,
  patientRefundPreviewSchema,
  patientRefundStatusQuerySchema,
} from '../validators/refundValidator.js';

const router = express.Router();

const refundLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
});

// Patient cancellation/refund workflow verified via quoteRef + enquiryRef + registered email (no login required)
router.post(
  '/preview',
  refundLimiter,
  validate({ body: patientRefundPreviewSchema }),
  previewPatientRefund
);

router.post(
  '/request',
  refundLimiter,
  validate({ body: patientRefundCreateSchema }),
  createPatientRefundRequest
);

router.post(
  '/status',
  refundLimiter,
  validate({ body: patientRefundStatusQuerySchema }),
  getPatientRefundStatus
);

export default router;
