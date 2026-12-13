import { apiClient } from './apiClient';
import { CMS_DEFAULTS } from '@/data/cmsDefaults';

export const HAS_REMOTE_API = Boolean(import.meta.env.VITE_API_BASE_URL);

export function setAuthToken(token) {
  if (token) {
    apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common.Authorization;
  }
}

export async function fetchHomepageContent() {
  if (!HAS_REMOTE_API) {
    return CMS_DEFAULTS;
  }

  try {
    const { data } = await apiClient.get('/api/v1/cms/bootstrap');
    return {
      ...CMS_DEFAULTS,
      ...data,
    };
  } catch {
    return CMS_DEFAULTS;
  }
}

export async function fetchServiceTrackBySlug(slug) {
  const content = await fetchHomepageContent();
  return (
    content.servicePillars.find((pillar) => pillar.slug === slug) ||
    content.servicePillars[0]
  );
}

export async function adminLogin(credentials) {
  if (!HAS_REMOTE_API) {
    return {
      mode: 'local-preview',
      user: {
        id: 'preview-admin',
        name: 'Preview Administrator',
        email: credentials.email,
        role: 'super_admin',
      },
      token: null,
    };
  }

  const { data } = await apiClient.post('/api/v1/auth/login', credentials);
  if (data.token) {
    setAuthToken(data.token);
  }
  return data;
}

export async function submitInquiry(payload) {
  if (!HAS_REMOTE_API) {
    return {
      ok: true,
      mode: 'local-preview',
      receivedAt: new Date().toISOString(),
      referenceId: `MT-${Math.floor(100000 + Math.random() * 900000)}`,
      payload,
    };
  }

  const { data } = await apiClient.post('/api/v1/inquiries', payload);
  return data;
}

export async function submitMedicalEnquiry(formDataPayload) {
  if (!HAS_REMOTE_API) {
    return {
      ok: true,
      mode: 'local-preview',
      receivedAt: new Date().toISOString(),
      referenceId: `MED-${Math.floor(100000 + Math.random() * 900000)}`,
      message:
        'Logged in local preview mode. Connect Express backend + private document storage to persist clinical files.',
    };
  }

  const { data } = await apiClient.post('/api/v1/medical-enquiries', formDataPayload, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function submitTravelEnquiry(payload) {
  if (!HAS_REMOTE_API) {
    return {
      ok: true,
      mode: 'local-preview',
      receivedAt: new Date().toISOString(),
      referenceId: `TRV-${Math.floor(100000 + Math.random() * 900000)}`,
      payload,
    };
  }

  const { data } = await apiClient.post('/api/v1/travel-enquiries', payload);
  return data;
}
