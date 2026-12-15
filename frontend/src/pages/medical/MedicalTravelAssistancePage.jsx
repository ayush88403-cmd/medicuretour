import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/layouts/MedicalLayout';
import { TravelServiceIllustration } from '@/components/medical/MedicalIllustrations';
import './MedicalCatalogPages.scss';

export default function MedicalTravelAssistancePage() {
  const { cms } = useCms();
  const { medicalTravelHighlights, landing } = cms.medical.pageConfig;
  const travelSupportBanner = landing?.travelSupportBanner || {
    eyebrow: 'MEDICAL TRAVEL FACILITATION',
    title: 'Our Facilitation & Travel Services Cover Every Need',
    description:
      'Visa guidance, airport reception, recovery-friendly accommodation, local transport, and leisure excursions arranged only after medical clearance.',
  };

  return (
    <MedicalLayout>
      <Helmet>
        <title>Medical Travel Assistance | {cms.brand.name}</title>
        <meta
          name="description"
          content="Near-hospital stays, medical visa guidance, airport pickup, local transfers, recovery care, and cleared sightseeing for medical travelers in India."
        />
      </Helmet>

      <section className="med-page-hero">
        <div className="container med-page-hero__row">
          <div className="med-page-hero__copy">
            <span className="med-eyebrow">{travelSupportBanner.eyebrow}</span>
            <h1 className="med-title">{travelSupportBanner.title}</h1>
            <p className="med-subtitle">{travelSupportBanner.description}</p>
          </div>
          <Link to="/medical/enquiry?mode=guided" className="med-btn med-btn--primary">
            <span>Request Travel &amp; Care Facilitation</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="med-section">
        <div className="container">
          <div className="med-grid-3">
            {medicalTravelHighlights.map((item) => (
              <article key={item.id} className="med-svc-card">
                <div className="med-svc-card__circle">
                  <TravelServiceIllustration id={item.id} />
                </div>
                <div className="med-svc-card__copy">
                  <h2>{item.title}</h2>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="med-recovery-banner">
            <div className="med-recovery-banner__text">
              <Info size={20} color="#1b8a82" style={{ flexShrink: 0, marginTop: 2 }} />
              <p>
                <strong>Facilitation &amp; Recovery Policy:</strong> MedicureTour acts as a medical
                tourism facilitator—not a hospital or physician. Sightseeing is offered strictly
                after treating doctor clearance, and care facilitation with NABH-accredited
                hospitals remains subject to verified accreditation and actual arrangements.
              </p>
            </div>
            <Link to="/medical/enquiry" className="med-btn med-btn--teal">
              <span>Start Basic Enquiry</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </MedicalLayout>
  );
}
