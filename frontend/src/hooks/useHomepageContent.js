import { useCms } from '@/context/CmsContext';

export function useHomepageContent() {
  const { cms } = useCms();

  return {
    data: cms,
    isLoading: false,
    error: null,
  };
}

export function useServiceTrack(slug) {
  const { cms } = useCms();
  const track =
    cms.servicePillars.find((pillar) => pillar.slug === slug) ||
    cms.servicePillars[0];

  return {
    data: track,
  };
}
