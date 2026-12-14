import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  downloadPatientInvoicePdf,
  requestPatientInvoiceAccess,
} from '../controllers/invoiceController.js';
import { validate } from '../middleware/validate.js';
import {
  invoiceNumberParamSchema,
  patientInvoiceAccessSchema,
} from '../validators/invoiceValidator.js';

const router = express.Router();

const invoiceLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

// Patient invoice lookup requires matching quoteRef + enquiryRef + registered email (no login required)
router.post(
  '/access',
  invoiceLimiter,
  validate({ body: patientInvoiceAccessSchema }),
  requestPatientInvoiceAccess
);

// Protected by signed invoice access token; never exposes invoices publicly
router.get(
  '/:invoiceNumber/pdf',
  invoiceLimiter,
  validate({ params: invoiceNumberParamSchema }),
  downloadPatientInvoicePdf
);

export default router;
