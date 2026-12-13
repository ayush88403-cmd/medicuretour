import { useQuery } from '@tanstack/react-query';
import { useCms } from '@/context/CmsContext';
import { fetchHomepageContent, HAS_REMOTE_API } from '@/services/cmsService';

export function useHomepageContent() {
  const { cms } = useCms();

  const query = useQuery({
    queryKey: ['cms', 'homepage'],
    queryFn: fetchHomepageContent,
    initialData: cms,
    enabled: HAS_REMOTE_API,
    staleTime: 5 * 60 * 1000,
  });

  return {
    ...query,
    data: HAS_REMOTE_API ? query.data : cms,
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
