import { z } from 'zod';
import { objectIdSchema } from './coordinationValidator.js';

export const cancellationStageSchema = z.enum([
  'before_confirmation',
  'after_confirmation',
  'within_notice_window',
  'post_arrival',
  'agency_cancelled',
]);

export const refundReasonCategorySchema = z.enum([
  'schedule_change',
  'medical_advisory',
  'visa_delay',
  'travel_disruption',
  'duplicate_payment',
  'service_cancelled',
  'other',
]);

export const patientRefundPreviewSchema = z
  .object({
    quoteRef: z.string().trim().min(4).max(60),
    enquiryRef: z.string().trim().min(4).max(60),
    email: z.string().trim().email().max(160),
    transactionRef: z.string().trim().min(4).max(60).optional(),
    cancellationStage: cancellationStageSchema.default('before_confirmation'),
  })
  .strict();

export const patientRefundCreateSchema = z
  .object({
    quoteRef: z.string().trim().min(4).max(60),
    enquiryRef: z.string().trim().min(4).max(60),
    email: z.string().trim().email().max(160),
    transactionRef: z.string().trim().min(4).max(60),
    cancellationStage: cancellationStageSchema,
    reasonCategory: refundReasonCategorySchema,
    reasonDetails: z.string().trim().min(10).max(1000),
  })
  .strict();

export const patientRefundStatusQuerySchema = z
  .object({
    refundRequestRef: z.string().trim().min(4).max(60),
    email: z.string().trim().email().max(160),
  })
  .strict();

export const refundIdParamSchema = z.object({
  id: objectIdSchema,
});

export const listRefundRequestsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z
    .enum(['requested', 'under_review', 'approved', 'processing', 'refunded', 'rejected'])
    .optional(),
  quotationId: objectIdSchema.optional(),
  enquiryReferenceId: z.string().trim().max(60).optional(),
});

export const reviewRefundRequestSchema = z
  .object({
    decision: z.enum(['under_review', 'approved', 'rejected']),
    approvedRefundAmount: z.coerce.number().min(0).optional(),
    reviewNotes: z.string().trim().max(1000).optional(),
    rejectionReason: z.string().trim().max(1000).optional(),
  })
  .strict();

export const executeRefundSchema = z
  .object({
    notes: z.string().trim().max(500).optional(),
  })
  .strict();

export const updateCancellationPolicySchema = z
  .object({
    key: z.enum(['default', 'medical', 'travel']),
    nonRefundableCoordinationFee: z.boolean().optional(),
    beforeConfirmationRefundPercent: z.coerce.number().min(0).max(100).optional(),
    afterConfirmationRefundPercent: z.coerce.number().min(0).max(100).optional(),
    withinNoticeWindowRefundPercent: z.coerce.number().min(0).max(100).optional(),
    postArrivalRefundPercent: z.coerce.number().min(0).max(100).optional(),
    agencyCancelledRefundPercent: z.coerce.number().min(0).max(100).optional(),
    noticeWindowHours: z.coerce.number().int().min(1).max(720).optional(),
    processingFeePercent: z.coerce.number().min(0).max(25).optional(),
    policySummary: z.string().trim().min(10).max(1000).optional(),
    isActive: z.boolean().optional(),
  })
  .strict();
