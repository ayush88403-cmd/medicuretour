import { z } from 'zod';
import { objectIdSchema } from './coordinationValidator.js';

export const paymentKindSchema = z.enum(['full', 'advance', 'balance']);

export const createCoordinatorOrderSchema = z
  .object({
    quotationId: objectIdSchema,
    paymentKind: paymentKindSchema,
  })
  .strict();

export const publicQuotationLookupSchema = z.object({
  quoteRef: z.string().trim().min(4).max(60),
  enquiryRef: z.string().trim().min(4).max(60),
});

export const createPublicOrderSchema = z
  .object({
    quoteRef: z.string().trim().min(4).max(60),
    enquiryRef: z.string().trim().min(4).max(60),
    paymentKind: paymentKindSchema,
  })
  .strict();

export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().trim().min(6).max(120),
  razorpay_payment_id: z.string().trim().min(6).max(120),
  razorpay_signature: z.string().trim().min(16).max(256),
});

export const listTransactionsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['created', 'captured', 'failed', 'refunded']).optional(),
  quotationId: objectIdSchema.optional(),
  enquiryReferenceId: z.string().trim().max(60).optional(),
});
