import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CmsProvider } from '@/context/CmsContext';
import { useHomepageContent } from '@/hooks/useHomepageContent';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ErrorBoundary from '@/components/common/ErrorBoundary';
import Home from '@/pages/Home';

const InfoPage = lazy(() => import('@/pages/InfoPage'));
const InquiryModal = lazy(() => import('@/components/home/InquiryModal'));

// Medical + Travel Logistics Pages (Light Clinical Theme)
const MedicalLandingPage = lazy(() => import('@/pages/medical/MedicalLandingPage'));
const MedicalSpecialitiesPage = lazy(() => import('@/pages/medical/MedicalSpecialitiesPage'));
const MedicalSpecialityDetailPage = lazy(() =>
  import('@/pages/medical/MedicalSpecialityDetailPage')
);
const MedicalTreatmentsPage = lazy(() => import('@/pages/medical/MedicalTreatmentsPage'));
const MedicalTreatmentDetailPage = lazy(() =>
  import('@/pages/medical/MedicalTreatmentDetailPage')
);
const MedicalHospitalsPage = lazy(() => import('@/pages/medical/MedicalHospitalsPage'));
const MedicalHospitalDetailPage = lazy(() => import('@/pages/medical/MedicalHospitalDetailPage'));
const MedicalDoctorsPage = lazy(() => import('@/pages/medical/MedicalDoctorsPage'));
const MedicalDoctorDetailPage = lazy(() => import('@/pages/medical/MedicalDoctorDetailPage'));
const MedicalEnquiryPage = lazy(() => import('@/pages/medical/MedicalEnquiryPage'));
const MedicalProcessPage = lazy(() => import('@/pages/medical/MedicalProcessPage'));
const MedicalTravelAssistancePage = lazy(() =>
  import('@/pages/medical/MedicalTravelAssistancePage')
);

// Only Travel Logistics Pages (Warm Bright Travel Theme)
const TravelLandingPage = lazy(() => import('@/pages/travel/TravelLandingPage'));
const TravelDestinationsPage = lazy(() => import('@/pages/travel/TravelDestinationsPage'));
const TravelDestinationDetailPage = lazy(() =>
  import('@/pages/travel/TravelDestinationDetailPage')
);

// Admin CMS Portal (Light Dashboard Theme)
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'));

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

function HomeLayout({ children, onOpenInquiry, inquiryState, closeInquiry }) {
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

function AppRoutes() {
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
    <>
      <ScrollToTop />
      <ErrorBoundary>
        <Suspense fallback={null}>
        <Routes>
          {/* Preserved Homepage & Shared Info Routes */}
          <Route
            path="/"
            element={
              <HomeLayout
                onOpenInquiry={openInquiry}
                inquiryState={inquiryState}
                closeInquiry={closeInquiry}
              >
                <Home onOpenInquiry={openInquiry} />
              </HomeLayout>
            }
          />
          <Route
            path="/about"
            element={
              <HomeLayout
                onOpenInquiry={openInquiry}
                inquiryState={inquiryState}
                closeInquiry={closeInquiry}
              >
                <InfoPage pageKey="about" onOpenInquiry={openInquiry} />
              </HomeLayout>
            }
          />
          <Route
            path="/destinations"
            element={<Navigate to="/travel/destinations" replace />}
          />
          <Route
            path="/packages"
            element={<Navigate to="/services/travel-logistics" replace />}
          />
          <Route
            path="/contact"
            element={
              <HomeLayout
                onOpenInquiry={openInquiry}
                inquiryState={inquiryState}
                closeInquiry={closeInquiry}
              >
                <InfoPage pageKey="contact" onOpenInquiry={openInquiry} />
              </HomeLayout>
            }
          />

          {/* Medical + Travel Logistics (Light Theme) */}
          <Route path="/services/medical-travel-logistics" element={<MedicalLandingPage />} />
          <Route path="/medical/specialities" element={<MedicalSpecialitiesPage />} />
          <Route path="/medical/specialities/:slug" element={<MedicalSpecialityDetailPage />} />
          <Route path="/medical/treatments" element={<MedicalTreatmentsPage />} />
          <Route path="/medical/treatments/:slug" element={<MedicalTreatmentDetailPage />} />
          <Route path="/medical/hospitals" element={<MedicalHospitalsPage />} />
          <Route path="/medical/hospitals/:slug" element={<MedicalHospitalDetailPage />} />
          <Route path="/medical/doctors" element={<MedicalDoctorsPage />} />
          <Route path="/medical/doctors/:slug" element={<MedicalDoctorDetailPage />} />
          <Route path="/medical/enquiry" element={<MedicalEnquiryPage />} />
          <Route path="/medical/process" element={<MedicalProcessPage />} />
          <Route path="/medical/travel-assistance" element={<MedicalTravelAssistancePage />} />

          {/* Only Travel Logistics (Warm Bright Travel Theme) */}
          <Route path="/services/travel-logistics" element={<TravelLandingPage />} />
          <Route path="/travel/destinations" element={<TravelDestinationsPage />} />
          <Route path="/travel/destinations/:slug" element={<TravelDestinationDetailPage />} />

          {/* Admin CMS Portal */}
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/:module" element={<AdminDashboardPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </ErrorBoundary>
    </>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <CmsProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </CmsProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}
