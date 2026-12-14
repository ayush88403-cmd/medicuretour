import { apiClient } from './apiClient';
import { CMS_DEFAULTS } from '@/data/cmsDefaults';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').trim();
export const HAS_REMOTE_API = Boolean(API_BASE);

function asId(val) {
  if (!val) return '';
  return typeof val === 'object' && val._id ? String(val._id) : String(val);
}

function asIdArray(arr) {
  return Array.isArray(arr) ? arr.map(asId).filter(Boolean) : [];
}

export function normalizeCatalogPayload(data = {}) {
  const med = data.medical || {};
  const trv = data.travel || {};

  return {
    medical: {
      specialities: (med.specialities || []).map((s) => ({
        ...s,
        id: s.id || asId(s._id),
      })),
      treatments: (med.treatments || []).map((t) => ({
        ...t,
        id: t.id || asId(t._id),
        specialityId: asId(t.specialityId),
        hospitalIds: asIdArray(t.hospitalIds),
        doctorIds: asIdArray(t.doctorIds),
      })),
      hospitals: (med.hospitals || []).map((h) => ({
        ...h,
        id: h.id || asId(h._id),
        facilities: Array.isArray(h.facilities) ? h.facilities : [],
        galleryMediaIds:
          Array.isArray(h.galleryMediaIds) && h.galleryMediaIds.length > 0
            ? h.galleryMediaIds
            : [h.mediaId || 'media-panel-hospital'],
        specialityIds: asIdArray(h.specialityIds),
        treatmentIds: asIdArray(h.treatmentIds),
      })),
      doctors: (med.doctors || []).map((d) => ({
        ...d,
        id: d.id || asId(d._id),
        specialityId: asId(d.specialityId),
        hospitalId: asId(d.hospitalId),
        treatmentIds: asIdArray(d.treatmentIds),
      })),
      waitingPeriods: (med.waitingPeriods || []).map((w) => ({
        ...w,
        id: w.id || asId(w._id),
        hospitalId: asId(w.hospitalId),
        treatmentId: asId(w.treatmentId),
      })),
    },
    travel: {
      destinations: (trv.destinations || []).map((dest) => ({
        ...dest,
        id: dest.id || asId(dest._id),
        experiences: Array.isArray(dest.experiences) ? dest.experiences : [],
      })),
      travelPackages: (trv.travelPackages || []).map((pkg) => ({
        ...pkg,
        id: pkg.id || asId(pkg._id),
        highlights: Array.isArray(pkg.highlights) ? pkg.highlights : [],
      })),
    },
  };
}

export function setAuthToken(token) {
  if (token) {
    apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common.Authorization;
  }
}

export async function fetchCatalogBootstrap() {
  if (!HAS_REMOTE_API) {
    throw new Error('Backend API URL (VITE_API_BASE_URL) is not configured.');
  }

  const { data } = await apiClient.get('/api/v1/cms/bootstrap');
  return normalizeCatalogPayload(data);
}

export async function fetchHomepageContent() {
  if (!HAS_REMOTE_API) {
    return CMS_DEFAULTS;
  }

  const normalized = await fetchCatalogBootstrap();
  return {
    ...CMS_DEFAULTS,
    medical: {
      ...CMS_DEFAULTS.medical,
      ...normalized.medical,
    },
    travel: {
      ...CMS_DEFAULTS.travel,
      ...normalized.travel,
    },
  };
}

export async function fetchServiceTrackBySlug(slug) {
  return (
    CMS_DEFAULTS.servicePillars.find((pillar) => pillar.slug === slug) ||
    CMS_DEFAULTS.servicePillars[0]
  );
}

export async function loginCoordinator(credentials) {
  if (!HAS_REMOTE_API) {
    throw new Error('Backend API URL (VITE_API_BASE_URL) is not configured.');
  }

  const { data } = await apiClient.post('/api/v1/auth/login', credentials);
  const accessToken = data.accessToken || data.token;
  if (accessToken) {
    setAuthToken(accessToken);
  }
  return data;
}

export async function refreshCoordinatorToken() {
  if (!HAS_REMOTE_API) {
    throw new Error('Backend API URL (VITE_API_BASE_URL) is not configured.');
  }

  const { data } = await apiClient.post('/api/v1/auth/refresh');
  const accessToken = data.accessToken || data.token;
  if (accessToken) {
    setAuthToken(accessToken);
  }
  return data;
}

export async function logoutCoordinator() {
  if (HAS_REMOTE_API) {
    await apiClient.post('/api/v1/auth/logout');
  }
  setAuthToken(null);
}

export async function submitInquiry(payload) {
  if (!HAS_REMOTE_API) {
    throw new Error(
      'Unable to submit enquiry: Backend API URL (VITE_API_BASE_URL) is not configured.'
    );
  }

  const { data } = await apiClient.post('/api/v1/inquiries', payload);
  if (!data?.referenceId) {
    throw new Error('Server did not return a valid enquiry reference ID.');
  }
  return data;
}

export async function submitMedicalEnquiry(formDataPayload) {
  if (!HAS_REMOTE_API) {
    throw new Error(
      'Unable to submit medical enquiry: Backend API URL (VITE_API_BASE_URL) is not configured.'
    );
  }

  const { data } = await apiClient.post('/api/v1/medical-enquiries', formDataPayload, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  if (!data?.referenceId) {
    throw new Error('Server did not return a valid medical enquiry reference ID.');
  }
  return data;
}

export async function submitTravelEnquiry(payload) {
  if (!HAS_REMOTE_API) {
    throw new Error(
      'Unable to submit travel enquiry: Backend API URL (VITE_API_BASE_URL) is not configured.'
    );
  }

  const { data } = await apiClient.post('/api/v1/travel-enquiries', payload);
  if (!data?.referenceId) {
    throw new Error('Server did not return a valid travel enquiry reference ID.');
  }
  return data;
}
