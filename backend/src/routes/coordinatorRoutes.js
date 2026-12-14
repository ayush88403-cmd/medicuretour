import express from 'express';
import {
  assignMedicalRecommendations,
  createDestination,
  createDoctor,
  createHospital,
  createQuotation,
  createSpeciality,
  createTravelPackage,
  createTreatment,
  deleteWaitingPeriod,
  getMedicalEnquiry,
  getQuotation,
  getTravelEnquiry,
  listMedicalEnquiries,
  listQuotations,
  listTravelEnquiries,
  updateHospital,
  updateMedicalEnquiryStatus,
  updateMedicalLogistics,
  updateQuotation,
  updateTravelEnquiryStatus,
  updateTravelLogistics,
  upsertWaitingPeriod,
} from '../controllers/coordinatorController.js';
import {
  createCoordinatorOrder,
  listTransactions,
  verifyPayment,
} from '../controllers/paymentController.js';
import {
  downloadCoordinatorInvoicePdf,
  ensureInvoiceForPayment,
  getCoordinatorInvoice,
  listCoordinatorInvoices,
} from '../controllers/invoiceController.js';
import {
  executeCoordinatorRefund,
  getCoordinatorCancellationPolicies,
  listCoordinatorRefunds,
  reviewCoordinatorRefund,
  upsertCoordinatorCancellationPolicy,
} from '../controllers/refundController.js';
import { authenticateJwt, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createCoordinatorOrderSchema,
  listTransactionsQuerySchema,
  verifyPaymentSchema,
} from '../validators/paymentValidator.js';
import {
  invoiceIdParamSchema,
  listInvoicesQuerySchema,
} from '../validators/invoiceValidator.js';
import {
  executeRefundSchema,
  listRefundRequestsQuerySchema,
  refundIdParamSchema,
  reviewRefundRequestSchema,
  updateCancellationPolicySchema,
} from '../validators/refundValidator.js';
import {
  assignRecommendationsSchema,
  createQuotationSchema,
  idParamSchema,
  listEnquiriesQuerySchema,
  listQuotationsQuerySchema,
  updateLogisticsSchema,
  updateMedicalStatusSchema,
  updateQuotationSchema,
  updateTravelStatusSchema,
} from '../validators/coordinationValidator.js';

const router = express.Router();

router.use(authenticateJwt);

// Medical Enquiry Coordination (Protected)
router.get(
  '/medical-enquiries',
  requireRole('medical_coordinator'),
  validate({ query: listEnquiriesQuerySchema }),
  listMedicalEnquiries
);
router.get(
  '/medical-enquiries/:id',
  requireRole('medical_coordinator'),
  validate({ params: idParamSchema }),
  getMedicalEnquiry
);
router.patch(
  '/medical-enquiries/:id/status',
  requireRole('medical_coordinator'),
  validate({ params: idParamSchema, body: updateMedicalStatusSchema }),
  updateMedicalEnquiryStatus
);
router.put(
  '/medical-enquiries/:id/recommendations',
  requireRole('medical_coordinator'),
  validate({ params: idParamSchema, body: assignRecommendationsSchema }),
  assignMedicalRecommendations
);
router.patch(
  '/medical-enquiries/:id/logistics',
  requireRole('medical_coordinator', 'travel_coordinator'),
  validate({ params: idParamSchema, body: updateLogisticsSchema }),
  updateMedicalLogistics
);

// Travel Enquiry Coordination (Protected)
router.get(
  '/travel-enquiries',
  requireRole('travel_coordinator'),
  validate({ query: listEnquiriesQuerySchema }),
  listTravelEnquiries
);
router.get(
  '/travel-enquiries/:id',
  requireRole('travel_coordinator'),
  validate({ params: idParamSchema }),
  getTravelEnquiry
);
router.patch(
  '/travel-enquiries/:id/status',
  requireRole('travel_coordinator'),
  validate({ params: idParamSchema, body: updateTravelStatusSchema }),
  updateTravelEnquiryStatus
);
router.patch(
  '/travel-enquiries/:id/logistics',
  requireRole('travel_coordinator'),
  validate({ params: idParamSchema, body: updateLogisticsSchema }),
  updateTravelLogistics
);

// Quotations (Treatment & Travel)
router.get(
  '/quotations',
  requireRole('medical_coordinator', 'travel_coordinator'),
  validate({ query: listQuotationsQuerySchema }),
  listQuotations
);
router.get(
  '/quotations/:id',
  requireRole('medical_coordinator', 'travel_coordinator'),
  validate({ params: idParamSchema }),
  getQuotation
);
router.post(
  '/quotations',
  requireRole('medical_coordinator', 'travel_coordinator'),
  validate({ body: createQuotationSchema }),
  createQuotation
);
router.patch(
  '/quotations/:id',
  requireRole('medical_coordinator', 'travel_coordinator'),
  validate({ params: idParamSchema, body: updateQuotationSchema }),
  updateQuotation
);

// Coordinator Catalog Operations
router.post('/hospitals', requireRole('medical_coordinator'), createHospital);
router.put('/hospitals/:id', requireRole('medical_coordinator'), updateHospital);
router.post('/doctors', requireRole('medical_coordinator'), createDoctor);
router.post('/specialities', requireRole('medical_coordinator'), createSpeciality);
router.post('/treatments', requireRole('medical_coordinator'), createTreatment);
router.put('/waiting-periods', requireRole('medical_coordinator'), upsertWaitingPeriod);
router.delete('/waiting-periods/:id', requireRole('medical_coordinator'), deleteWaitingPeriod);

router.post('/destinations', requireRole('travel_coordinator'), createDestination);
router.post('/packages', requireRole('travel_coordinator'), createTravelPackage);

// Coordinator Payment Orders & Verification
router.post(
  '/payments/orders',
  requireRole('medical_coordinator', 'travel_coordinator'),
  validate({ body: createCoordinatorOrderSchema }),
  createCoordinatorOrder
);
router.post(
  '/payments/verify',
  requireRole('medical_coordinator', 'travel_coordinator'),
  validate({ body: verifyPaymentSchema }),
  verifyPayment
);
router.get(
  '/payments/transactions',
  requireRole('medical_coordinator', 'travel_coordinator'),
  validate({ query: listTransactionsQuerySchema }),
  listTransactions
);
router.post(
  '/payments/:id/invoice',
  requireRole('medical_coordinator', 'travel_coordinator'),
  validate({ params: invoiceIdParamSchema }),
  ensureInvoiceForPayment
);

// Protected Invoices
router.get(
  '/invoices',
  requireRole('medical_coordinator', 'travel_coordinator'),
  validate({ query: listInvoicesQuerySchema }),
  listCoordinatorInvoices
);
router.get(
  '/invoices/:id',
  requireRole('medical_coordinator', 'travel_coordinator'),
  validate({ params: invoiceIdParamSchema }),
  getCoordinatorInvoice
);
router.get(
  '/invoices/:id/pdf',
  requireRole('medical_coordinator', 'travel_coordinator'),
  validate({ params: invoiceIdParamSchema }),
  downloadCoordinatorInvoicePdf
);

// Protected Cancellation Policies & Refund Workflow
router.get(
  '/cancellation-policies',
  requireRole('medical_coordinator', 'travel_coordinator'),
  getCoordinatorCancellationPolicies
);
router.put(
  '/cancellation-policies',
  requireRole('medical_coordinator', 'travel_coordinator'),
  validate({ body: updateCancellationPolicySchema }),
  upsertCoordinatorCancellationPolicy
);
router.get(
  '/refunds',
  requireRole('medical_coordinator', 'travel_coordinator'),
  validate({ query: listRefundRequestsQuerySchema }),
  listCoordinatorRefunds
);
router.patch(
  '/refunds/:id/review',
  requireRole('medical_coordinator', 'travel_coordinator'),
  validate({ params: refundIdParamSchema, body: reviewRefundRequestSchema }),
  reviewCoordinatorRefund
);
router.post(
  '/refunds/:id/execute',
  requireRole('medical_coordinator', 'travel_coordinator'),
  validate({ params: refundIdParamSchema, body: executeRefundSchema }),
  executeCoordinatorRefund
);

export default router;
