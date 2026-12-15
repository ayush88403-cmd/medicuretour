import { apiClient } from './apiClient';
import { CMS_DEFAULTS } from '@/data/cmsDefaults';
import { submitToWeb3Forms } from './web3formsService';

// Preserved for dormant Phase 4/5 paymentService imports without triggering public API calls
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').trim();
export const HAS_REMOTE_API = Boolean(API_BASE);

export function setAuthToken(token) {
  if (token) {
    apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common.Authorization;
  }
}

export async function fetchHomepageContent() {
  return CMS_DEFAULTS;
}

export async function fetchServiceTrackBySlug(slug) {
  return (
    CMS_DEFAULTS.servicePillars.find((pillar) => pillar.slug === slug) ||
    CMS_DEFAULTS.servicePillars[0]
  );
}

export async function submitInquiry(payload) {
  return submitToWeb3Forms({
    prefix: 'MT',
    subject: `MedicureTour General Enquiry — ${payload.serviceType || 'Assistance'}`,
    fromName: payload.fullName,
    email: payload.email,
    fields: {
      full_name: payload.fullName,
      email: payload.email,
      country: payload.country,
      phone_whatsapp: payload.phone,
      service_track: payload.serviceType,
      requirements_notes: payload.notes,
      reports_note: 'Basic enquiry only; medical reports shared separately if required.',
    },
  });
}

export async function submitMedicalEnquiry(rawPayload) {
  const values =
    typeof FormData !== 'undefined' && rawPayload instanceof FormData
      ? Object.fromEntries(
          Array.from(rawPayload.entries()).filter(([, val]) => !(val instanceof File))
        )
      : { ...(rawPayload || {}) };

  return submitToWeb3Forms({
    prefix: 'MED',
    subject: `MedicureTour Medical Facilitation Enquiry (${values.pathway || 'general'})`,
    fromName: values.patientName,
    email: values.email,
    botcheck: Boolean(values.botcheck),
    fields: {
      pathway: values.pathway || 'guided',
      patient_name: values.patientName,
      email: values.email,
      country: values.country,
      city: values.city,
      phone_whatsapp: values.phone,
      speciality_interest: values.specialityId,
      treatment_interest: values.treatmentId,
      body_area: values.bodyArea,
      preferred_city_india: values.preferredLocation,
      approx_budget: values.budgetRange,
      medical_summary: values.problemSummary,
      travel_needs: values.travelNeeds,
      reports_channel:
        'Patient informed that medical reports will be shared later via a separate secure channel.',
    },
  });
}

export async function submitTravelEnquiry(payload) {
  return submitToWeb3Forms({
    prefix: 'TRV',
    subject: `MedicureTour India Travel Enquiry — ${payload.destination || 'India'}`,
    fromName: payload.travelerName,
    email: payload.email,
    botcheck: Boolean(payload.botcheck),
    fields: {
      traveler_name: payload.travelerName,
      email: payload.email,
      phone_whatsapp: payload.phone,
      destination: payload.destination,
      arrival_date: payload.arrivalDate,
      departure_date: payload.departureDate,
      travelers_count: payload.travelersCount,
      accommodation_preference: payload.accommodationPreference,
      transport_needs: payload.transportNeeds,
      sightseeing_interests: payload.sightseeingInterests,
      estimated_budget: payload.budget,
    },
  });
}
