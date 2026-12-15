import { z } from 'zod';

export const quickMedicalEnquirySchema = z.object({
  patientName: z.string().trim().min(2, 'Enter patient name'),
  email: z.string().trim().email('Enter a valid email address'),
  country: z.string().trim().min(2, 'Enter country'),
  city: z.string().trim().min(2, 'Enter city'),
  phone: z.string().trim().min(6, 'Enter valid phone / WhatsApp'),
  problemSummary: z.string().trim().min(8, 'Share a brief overview of your enquiry'),
  botcheck: z.boolean().optional().default(false),
});

export const medicalEnquirySchema = z.object({
  patientName: z.string().trim().min(2, 'Please enter patient full name'),
  email: z.string().trim().email('Please enter a valid email address'),
  country: z.string().trim().min(2, 'Please enter country of residence'),
  city: z.string().trim().min(2, 'Please enter your city'),
  phone: z.string().trim().min(6, 'Please enter a valid phone or WhatsApp number'),
  specialityId: z.string().optional(),
  treatmentId: z.string().optional(),
  bodyArea: z.string().optional(),
  preferredLocation: z.string().optional(),
  budgetRange: z.string().optional(),
  problemSummary: z.string().trim().min(10, 'Please briefly share your general treatment interest'),
  travelNeeds: z.string().optional(),
  botcheck: z.boolean().optional().default(false),
});

export const travelEnquirySchema = z
  .object({
    travelerName: z.string().trim().min(2, 'Please enter your name'),
    email: z.string().trim().email('Please enter a valid email'),
    phone: z.string().trim().min(6, 'Please enter a valid contact number'),
    destination: z.string().trim().min(2, 'Please select or enter a destination'),
    arrivalDate: z.string().min(4, 'Please select an arrival date'),
    departureDate: z.string().min(4, 'Please select a departure date'),
    travelersCount: z.coerce.number().int().min(1, 'At least 1 traveler'),
    accommodationPreference: z.string().min(2, 'Select accommodation preference'),
    transportNeeds: z.string().min(2, 'Select transport preference'),
    sightseeingInterests: z.string().optional(),
    budget: z.string().optional(),
    botcheck: z.boolean().optional().default(false),
  })
  .refine(
    (data) => {
      if (!data.arrivalDate || !data.departureDate) return true;
      return new Date(data.departureDate) >= new Date(data.arrivalDate);
    },
    {
      path: ['departureDate'],
      message: 'Departure date cannot be earlier than arrival date',
    }
  );
