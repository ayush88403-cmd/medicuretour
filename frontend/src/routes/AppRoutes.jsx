import { Suspense, lazy, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ErrorBoundary from '@/components/common/ErrorBoundary';
import WhatsAppFloat from '@/components/common/WhatsAppFloat';
import HomeLayout from '@/layouts/HomeLayout';
import Home from '@/pages/Home';

const InfoPage = lazy(() => import('@/pages/InfoPage'));
const LegalPage = lazy(() => import('@/pages/LegalPage'));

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
const QuotationPaymentPage = lazy(() => import('@/pages/payment/QuotationPaymentPage'));

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');
      const timer = setTimeout(() => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
      return () => clearTimeout(timer);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [pathname, hash]);
  return null;
}

export default function AppRoutes() {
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
            <Route
              path="/medical/hospitals"
              element={<Navigate to="/services/medical-travel-logistics" replace />}
            />
            <Route
              path="/medical/hospitals/:slug"
              element={<Navigate to="/services/medical-travel-logistics" replace />}
            />
            <Route
              path="/medical/doctors"
              element={<Navigate to="/services/medical-travel-logistics" replace />}
            />
            <Route
              path="/medical/doctors/:slug"
              element={<Navigate to="/services/medical-travel-logistics" replace />}
            />
            <Route path="/medical/enquiry" element={<MedicalEnquiryPage />} />
            <Route path="/medical/process" element={<MedicalProcessPage />} />
            <Route path="/medical/travel-assistance" element={<MedicalTravelAssistancePage />} />

            {/* Only Travel Logistics (Warm Bright Travel Theme) */}
            <Route path="/services/travel-logistics" element={<TravelLandingPage />} />
            <Route path="/travel/destinations" element={<TravelDestinationsPage />} />
            <Route path="/travel/destinations/:slug" element={<TravelDestinationDetailPage />} />

            {/* Legal & Compliance Pages */}
            <Route path="/privacy-policy" element={<LegalPage docKey="privacy" />} />
            <Route path="/terms" element={<LegalPage docKey="terms" />} />
            <Route path="/medical-disclaimer" element={<LegalPage docKey="disclaimer" />} />

            {/* Quotation Payment Checkout */}
            <Route path="/payment" element={<QuotationPaymentPage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        <WhatsAppFloat />
      </ErrorBoundary>
    </>
  );
}
