import { z } from 'zod';

const optionalTrimmed = (max = 300) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .default('');

export const medicalEnquirySchema = z.object({
  pathway: z.enum(['known', 'guided']).default('guided'),
  patientName: z
    .string({ required_error: 'Patient name is required' })
    .trim()
    .min(2, 'Patient name must be at least 2 characters')
    .max(120),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .email('Please provide a valid email address')
    .max(180),
  country: z
    .string({ required_error: 'Country is required' })
    .trim()
    .min(2, 'Country is required')
    .max(100),
  city: optionalTrimmed(100),
  phone: z
    .string({ required_error: 'Phone number is required' })
    .trim()
    .min(6, 'Phone number must be at least 6 characters')
    .max(40),
  specialityId: optionalTrimmed(100),
  treatmentId: optionalTrimmed(100),
  hospitalId: optionalTrimmed(100),
  doctorId: optionalTrimmed(100),
  bodyArea: optionalTrimmed(150),
  preferredLocation: optionalTrimmed(150),
  budgetRange: optionalTrimmed(120),
  problemSummary: z
    .string({ required_error: 'Medical problem description is required' })
    .trim()
    .min(8, 'Please describe the medical condition or treatment request (min 8 chars)')
    .max(3000),
  medicalHistory: optionalTrimmed(2000),
  travelNeeds: optionalTrimmed(500),
});

export const travelEnquirySchema = z.object({
  travelerName: z
    .string({ required_error: 'Traveler name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(120),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .email('Please provide a valid email address')
    .max(180),
  phone: z
    .string({ required_error: 'Phone number is required' })
    .trim()
    .min(6, 'Phone number must be at least 6 characters')
    .max(40),
  destination: z
    .string({ required_error: 'Destination is required' })
    .trim()
    .min(2, 'Destination is required')
    .max(160),
  arrivalDate: optionalTrimmed(40),
  departureDate: optionalTrimmed(40),
  travelersCount: z.coerce.number().int().min(1).max(50).default(1),
  accommodationPreference: optionalTrimmed(160),
  transportNeeds: optionalTrimmed(300),
  sightseeingInterests: optionalTrimmed(500),
  budget: optionalTrimmed(120),
});

export const generalInquirySchema = z.object({
  fullName: z
    .string({ required_error: 'Full name is required' })
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(120),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .email('Please provide a valid email address')
    .max(180),
  country: optionalTrimmed(100),
  phone: z
    .string({ required_error: 'Phone number is required' })
    .trim()
    .min(6, 'Phone number must be at least 6 characters')
    .max(40),
  serviceType: z
    .enum(['Only Travel Logistics', 'Medical + Travel Logistics'])
    .default('Medical + Travel Logistics'),
  notes: z
    .string({ required_error: 'Notes are required' })
    .trim()
    .min(8, 'Please provide a brief overview (min 8 chars)')
    .max(2000),
});
