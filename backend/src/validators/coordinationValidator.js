import { z } from 'zod';
import { MEDICAL_ENQUIRY_STATUSES, TRAVEL_ENQUIRY_STATUSES } from '../models/index.js';

export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[a-fA-F0-9]{24}$/, 'Invalid MongoDB ObjectId format');

export const idParamSchema = z.object({
  id: objectIdSchema,
});

export const listEnquiriesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.string().trim().max(80).optional(),
  pathway: z.enum(['known', 'guided']).optional(),
  search: z.string().trim().max(120).optional(),
  assignedCoordinatorId: objectIdSchema.optional(),
});

export const listQuotationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  enquiryType: z.enum(['medical', 'travel']).optional(),
  status: z
    .enum(['draft', 'sent_to_patient', 'accepted_by_patient', 'expired', 'cancelled'])
    .optional(),
  enquiryReferenceId: z.string().trim().max(60).optional(),
});

export const updateMedicalStatusSchema = z.object({
  status: z.enum(MEDICAL_ENQUIRY_STATUSES),
  note: z.string().trim().max(1000).optional().default(''),
});

export const updateTravelStatusSchema = z.object({
  status: z.enum(TRAVEL_ENQUIRY_STATUSES),
  note: z.string().trim().max(1000).optional().default(''),
});

const recommendationItemSchema = z.object({
  hospitalId: objectIdSchema,
  doctorId: objectIdSchema.nullable().optional(),
  treatmentId: objectIdSchema.nullable().optional(),
  estimatedWaitingPeriod: z.string().trim().max(160).optional().default(''),
  coordinatorNotes: z.string().trim().max(1000).optional().default(''),
});

export const assignRecommendationsSchema = z.object({
  assignedCoordinatorId: objectIdSchema.nullable().optional(),
  preferredHospitalRef: objectIdSchema.nullable().optional(),
  preferredDoctorRef: objectIdSchema.nullable().optional(),
  preferredTreatmentRef: objectIdSchema.nullable().optional(),
  recommendations: z.array(recommendationItemSchema).max(10).optional(),
});

export const updateLogisticsSchema = z.object({
  visaAssistance: z
    .object({
      required: z.boolean().optional(),
      status: z
        .enum(['not_needed', 'pending_documents', 'invitation_letter_issued', 'visa_granted'])
        .optional(),
      embassyCountry: z.string().trim().max(100).optional(),
      notes: z.string().trim().max(500).optional(),
    })
    .optional(),
  accommodation: z
    .object({
      required: z.boolean().optional(),
      status: z.enum(['not_needed', 'pending_options', 'options_shared', 'arranged']).optional(),
      propertySummary: z.string().trim().max(250).optional(),
      checkInDate: z.string().trim().max(40).optional(),
      checkOutDate: z.string().trim().max(40).optional(),
      notes: z.string().trim().max(500).optional(),
    })
    .optional(),
  airportTransfers: z
    .object({
      pickupRequired: z.boolean().optional(),
      dropoffRequired: z.boolean().optional(),
      status: z
        .enum(['not_needed', 'pending_flight_details', 'scheduled', 'completed'])
        .optional(),
      flightNumber: z.string().trim().max(40).optional(),
      arrivalTime: z.string().trim().max(60).optional(),
      vehicleType: z.string().trim().max(80).optional(),
      notes: z.string().trim().max(500).optional(),
    })
    .optional(),
  hospitalTransportation: z
    .object({
      required: z.boolean().optional(),
      status: z.enum(['not_needed', 'scheduled', 'active']).optional(),
      notes: z.string().trim().max(500).optional(),
    })
    .optional(),
  sightseeing: z
    .object({
      requested: z.boolean().optional(),
      medicallyCleared: z.boolean().optional(),
      status: z.enum(['not_requested', 'awaiting_clearance', 'arranged']).optional(),
      notes: z.string().trim().max(500).optional(),
    })
    .optional(),
});

const quotationLineItemSchema = z.object({
  category: z.enum([
    'treatment_estimate',
    'coordination_fee',
    'visa_assistance',
    'accommodation',
    'airport_transfers',
    'hospital_transfers',
    'intercity_transport',
    'sightseeing',
    'other',
  ]),
  description: z.string().trim().min(2).max(250),
  quantity: z.coerce.number().int().min(1).max(100).default(1),
  unitAmount: z.coerce.number().min(0).max(100000000),
});

export const createQuotationSchema = z.object({
  enquiryType: z.enum(['medical', 'travel']),
  enquiryId: objectIdSchema,
  hospitalId: objectIdSchema.nullable().optional(),
  doctorId: objectIdSchema.nullable().optional(),
  treatmentId: objectIdSchema.nullable().optional(),
  currency: z.enum(['INR', 'USD']).default('USD'),
  lineItems: z.array(quotationLineItemSchema).min(1).max(25),
  advanceAllowed: z.boolean().default(true),
  advancePercentage: z.coerce.number().min(10).max(100).default(25),
  validUntil: z.string().datetime().optional().nullable(),
  notes: z.string().trim().max(1500).optional().default(''),
  status: z.enum(['draft', 'sent_to_patient']).default('draft'),
});

export const updateQuotationSchema = z.object({
  hospitalId: objectIdSchema.nullable().optional(),
  doctorId: objectIdSchema.nullable().optional(),
  treatmentId: objectIdSchema.nullable().optional(),
  currency: z.enum(['INR', 'USD']).optional(),
  lineItems: z.array(quotationLineItemSchema).min(1).max(25).optional(),
  advanceAllowed: z.boolean().optional(),
  advancePercentage: z.coerce.number().min(10).max(100).optional(),
  validUntil: z.string().datetime().optional().nullable(),
  notes: z.string().trim().max(1500).optional(),
  status: z
    .enum(['draft', 'sent_to_patient', 'accepted_by_patient', 'expired', 'cancelled'])
    .optional(),
});
