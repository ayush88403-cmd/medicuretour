import { Helmet } from 'react-helmet-async';
import { useHomepageContent } from '@/hooks/useHomepageContent';
import HeroSection from '@/components/home/HeroSection';
import ServiceDetailsSection from '@/components/home/ServiceDetailsSection';

export default function Home({ onOpenInquiry }) {
  const { data } = useHomepageContent();

  return (
    <>
      <Helmet>
        <title>{data.seo.title}</title>
        <meta name="description" content={data.seo.description} />
      </Helmet>

      <HeroSection hero={data.hero} servicePillars={data.servicePillars} />

      <ServiceDetailsSection
        servicePillars={data.servicePillars}
        destinations={data.destinations}
        onOpenInquiry={onOpenInquiry}
      />
    </>
  );
}
