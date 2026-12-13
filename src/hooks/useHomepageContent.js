import { useQuery } from '@tanstack/react-query';
import { CMS_DEFAULTS } from '@/data/cmsDefaults';
import { fetchHomepageContent, fetchServiceTrackBySlug } from '@/services/cmsService';

export function useHomepageContent() {
  return useQuery({
    queryKey: ['cms', 'homepage'],
    queryFn: fetchHomepageContent,
    initialData: CMS_DEFAULTS,
    staleTime: 5 * 60 * 1000,
  });
}

export function useServiceTrack(slug) {
  return useQuery({
    queryKey: ['cms', 'service-track', slug],
    queryFn: () => fetchServiceTrackBySlug(slug),
    initialData: () =>
      CMS_DEFAULTS.servicePillars.find((pillar) => pillar.slug === slug) ||
      CMS_DEFAULTS.servicePillars[0],
    staleTime: 5 * 60 * 1000,
  });
}
