import express from 'express';
import rateLimit from 'express-rate-limit';
import { getPublicCatalogBootstrap } from '../controllers/catalogController.js';
import {
  createGeneralInquiry,
  createMedicalEnquiry,
  createTravelEnquiry,
} from '../controllers/enquiryController.js';
import { validate } from '../middleware/validate.js';
import { uploadPrivateMedicalDocs } from '../services/storageService.js';
import {
  generalInquirySchema,
  travelEnquirySchema,
} from '../validators/enquiryValidator.js';

const router = express.Router();

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many enquiry submissions. Please wait a few minutes and try again.' },
});

router.get('/cms/bootstrap', getPublicCatalogBootstrap);

router.post(
  '/medical-enquiries',
  enquiryLimiter,
  uploadPrivateMedicalDocs.array('medicalDocuments', 6),
  createMedicalEnquiry
);

router.post(
  '/travel-enquiries',
  enquiryLimiter,
  validate({ body: travelEnquirySchema }),
  createTravelEnquiry
);

router.post(
  '/inquiries',
  enquiryLimiter,
  validate({ body: generalInquirySchema }),
  createGeneralInquiry
);

export default router;
