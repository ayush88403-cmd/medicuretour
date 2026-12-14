import { z } from 'zod';
import { objectIdSchema } from './coordinationValidator.js';

export const invoiceIdParamSchema = z.object({
  id: objectIdSchema,
});

export const invoiceNumberParamSchema = z.object({
  invoiceNumber: z.string().trim().min(6).max(60),
});

export const listInvoicesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['issued', 'void', 'partially_refunded', 'refunded']).optional(),
  quotationId: objectIdSchema.optional(),
  enquiryReferenceId: z.string().trim().max(60).optional(),
  invoiceNumber: z.string().trim().max(60).optional(),
});

export const patientInvoiceAccessSchema = z
  .object({
    quoteRef: z.string().trim().min(4).max(60),
    enquiryRef: z.string().trim().min(4).max(60),
    email: z.string().trim().email().max(160),
  })
  .strict();

export const patientInvoiceDownloadQuerySchema = z.object({
  token: z.string().trim().min(16).max(1024),
});
