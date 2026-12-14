import { Suspense, lazy } from 'react';
import { useHomepageContent } from '@/hooks/useHomepageContent';
import Navbar from '@/layouts/Navbar';
import Footer from '@/layouts/Footer';

const InquiryModal = lazy(() => import('@/components/home/InquiryModal'));

export default function HomeLayout({ children, onOpenInquiry, inquiryState, closeInquiry }) {
  const { data: cms } = useHomepageContent();

  return (
    <div className="theme-home app-shell">
      <Navbar
        brand={cms.brand}
        navigation={cms.navigation}
        onOpenInquiry={() => onOpenInquiry()}
      />
      <main>{children}</main>
      <Footer
        brand={cms.brand}
        servicePillars={cms.servicePillars}
        onOpenInquiry={onOpenInquiry}
      />
      {inquiryState.open && (
        <Suspense fallback={null}>
          <InquiryModal
            isOpen={inquiryState.open}
            initialServiceType={inquiryState.serviceType}
            onClose={closeInquiry}
          />
        </Suspense>
      )}
    </div>
  );
}
