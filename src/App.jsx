import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useHomepageContent } from '@/hooks/useHomepageContent';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Home from '@/pages/Home';

const ServiceTrackPage = lazy(() => import('@/pages/ServiceTrackPage'));
const InfoPage = lazy(() => import('@/pages/InfoPage'));
const InquiryModal = lazy(() => import('@/components/home/InquiryModal'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  const { data: cms } = useHomepageContent();
  const [inquiryState, setInquiryState] = useState({
    open: false,
    serviceType: 'Medical + Travel Logistics',
  });

  const openInquiry = (serviceType) => {
    setInquiryState({
      open: true,
      serviceType: serviceType || 'Medical + Travel Logistics',
    });
  };

  const closeInquiry = () => {
    setInquiryState((prev) => ({ ...prev, open: false }));
  };

  return (
    <div className="app-shell">
      <ScrollToTop />
      <Navbar
        brand={cms.brand}
        navigation={cms.navigation}
        onOpenInquiry={() => openInquiry()}
      />

      <main>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home onOpenInquiry={openInquiry} />} />
            <Route
              path="/services/travel-logistics"
              element={<ServiceTrackPage slug="travel-logistics" onOpenInquiry={openInquiry} />}
            />
            <Route
              path="/services/medical-travel-logistics"
              element={
                <ServiceTrackPage slug="medical-travel-logistics" onOpenInquiry={openInquiry} />
              }
            />
            <Route
              path="/about"
              element={<InfoPage pageKey="about" onOpenInquiry={openInquiry} />}
            />
            <Route
              path="/destinations"
              element={<InfoPage pageKey="destinations" onOpenInquiry={openInquiry} />}
            />
            <Route
              path="/packages"
              element={<InfoPage pageKey="packages" onOpenInquiry={openInquiry} />}
            />
            <Route
              path="/contact"
              element={<InfoPage pageKey="contact" onOpenInquiry={openInquiry} />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>

      <Footer
        brand={cms.brand}
        servicePillars={cms.servicePillars}
        onOpenInquiry={openInquiry}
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

export default function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </QueryClientProvider>
    </HelmetProvider>
  );
}
