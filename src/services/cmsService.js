import { apiClient } from './apiClient';
import { CMS_DEFAULTS } from '@/data/cmsDefaults';

const hasRemoteApi = Boolean(import.meta.env.VITE_API_BASE_URL);

/**
 * Fetches complete homepage CMS payload.
 * Uses remote Express/MongoDB API when VITE_API_BASE_URL is configured;
 * otherwise resolves structured default content for seamless local development.
 */
export async function fetchHomepageContent() {
  if (!hasRemoteApi) {
    return CMS_DEFAULTS;
  }

  try {
    const { data } = await apiClient.get('/api/v1/cms/homepage');
    return {
      ...CMS_DEFAULTS,
      ...data,
    };
  } catch {
    return CMS_DEFAULTS;
  }
}

/**
 * Fetches a single service pillar by route slug.
 */
export async function fetchServiceTrackBySlug(slug) {
  const content = await fetchHomepageContent();
  return (
    content.servicePillars.find((pillar) => pillar.slug === slug) ||
    content.servicePillars[0]
  );
}

/**
 * Submits a patient or traveler enquiry to the future Express/MongoDB backend.
 */
export async function submitInquiry(payload) {
  if (!hasRemoteApi) {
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
