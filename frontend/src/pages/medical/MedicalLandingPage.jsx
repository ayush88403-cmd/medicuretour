import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  Info,
  Plus,
  Search,
  Stethoscope,
} from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/layouts/MedicalLayout';
import QuickMedicalEnquiryCard from '@/components/medical/QuickMedicalEnquiryCard';
import DynamicIcon from '@/components/common/DynamicIcon';
import SmartImage from '@/components/common/SmartImage';
import {
  SpecialityIllustration,
  TravelServiceIllustration,
  TreatmentIllustration,
} from '@/components/medical/MedicalIllustrations';
import './MedicalLandingPage.scss';
import './MedicalCatalogPages.scss';

const STEP_SERVICE_MAP = {
  '01': 'med-assessment',
  '02': 'med-pretravel',
  '03': 'med-hospital',
  '04': 'med-airport',
  '05': 'med-recovery',
};

export default function MedicalLandingPage() {
  const { cms, resolveMedia } = useCms();
  const {
    landing,
    medicalTravelHighlights,
    processSteps,
  } = cms.medical.pageConfig;

  const heroMedia = resolveMedia(landing.heroMediaId);
  const vis = landing.sectionVisibility || {};
  const headings = landing.sectionHeadings || {};

  const publishedSpecialities = cms.medical.specialities.filter((s) => s.published);
  const publishedTreatments = cms.medical.treatments.filter((t) => t.published);

  return (
    <MedicalLayout>
      <Helmet>
        <title>Medical + Travel Logistics | {cms.brand.name}</title>
        <meta
          name="description"
          content="MedicureTour is a medical tourism facilitator connecting patients with suitable NABH-accredited Indian hospitals, specialist team assessment, and complete travel logistics."
        />
      </Helmet>

      {/* Hero Banner with Right-Side Enquiry Card */}
      <section className="med-hero-banner">
        <div className="med-hero-banner__bg" aria-hidden="true">
          <SmartImage
            src={heroMedia.url}
            fallbackSrc={heroMedia.fallbackUrl}
            alt={heroMedia.alt}
            className="med-hero-banner__img"
          />
          <div className="med-hero-banner__scrim" />
        </div>

        <div className="container med-hero-banner__grid">
          <div className="med-hero-banner__left">
            <span className="med-eyebrow">{landing.eyebrow}</span>
            <h1>{landing.title}</h1>
            <p className="med-hero-banner__sub">{landing.subtitle}</p>

            <ul className="med-hero-banner__highlights">
              {(landing.heroHighlights || []).map((item) => (
                <li key={item}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="med-hero-banner__ctas">
              <Link to="/medical/specialities" className="med-btn med-btn--primary">
                <span>Explore Specialities &amp; Treatments</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/medical/enquiry?mode=guided" className="med-btn med-btn--teal">
                <span>Start Basic Medical Enquiry</span>
              </Link>
            </div>
          </div>

          <div className="med-hero-banner__right">
            <QuickMedicalEnquiryCard
              heading={landing.quickFormTitle}
              subheading={landing.quickFormSubtitle}
              ctaLabel={landing.quickFormCta}
            />
          </div>
        </div>
      </section>

      {/* Two Patient Pathways */}
      <section className="med-section med-section--soft">
        <div className="container">
          <div className="med-pathways">
            <article className="med-pathway-card med-pathway-card--explore">
              <div className="med-pathway-card__top">
                <span className="med-badge">{landing.pathwayOne.badge}</span>
                <Search size={22} className="med-pathway-card__icon" aria-hidden="true" />
              </div>
              <h2>{landing.pathwayOne.title}</h2>
              <p>{landing.pathwayOne.description}</p>
              <ul className="med-pathway-card__list">
                <li>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>Browse clinical specialities &amp; care pathways</span>
                </li>
                <li>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>Review indicative hospital stay &amp; recovery travel details</span>
                </li>
                <li>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>Send a basic enquiry with your treatment interest</span>
                </li>
              </ul>
              <div className="med-pathway-card__actions">
                <Link to="/medical/specialities" className="med-btn med-btn--primary">
                  <span>{landing.pathwayOne.ctaLabel}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link to="/medical/treatments" className="med-btn med-btn--outline">
                  <span>{landing.pathwayOne.secondaryLabel}</span>
                </Link>
              </div>
            </article>

            <article className="med-pathway-card med-pathway-card--guided">
              <div className="med-pathway-card__top">
                <span className="med-badge med-badge--teal">{landing.pathwayTwo.badge}</span>
                <Stethoscope size={22} className="med-pathway-card__icon" aria-hidden="true" />
              </div>
              <h2>{landing.pathwayTwo.title}</h2>
              <p>{landing.pathwayTwo.description}</p>
              <ul className="med-pathway-card__list">
                <li>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>Submit basic contact &amp; condition overview via Web3Forms</span>
                </li>
                <li>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>Share medical records later through a separate secure channel</span>
                </li>
                <li>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>Specialist assessment targeting options &amp; quote within 48 hours</span>
                </li>
              </ul>
              <p className="med-pathway-card__disclaimer">
                <Info size={14} aria-hidden="true" />
                <span>{landing.pathwayTwo.disclaimer}</span>
              </p>
              <div className="med-pathway-card__actions">
                <Link to="/medical/enquiry?mode=guided" className="med-btn med-btn--teal">
                  <span>{landing.pathwayTwo.ctaLabel}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link to="/medical/process" className="med-btn med-btn--outline">
                  <span>How Facilitation Works</span>
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Services Section — 3-Column Horizontal Light-Blue Symbol Cards */}
      {vis.services !== false && (
        <section className="med-section">
          <div className="container">
            <div className="med-centered-head">
              <span className="med-eyebrow">{headings.servicesEyebrow}</span>
              <h2 className="med-title">Our Services Cover Every Need</h2>
              <p className="med-subtitle">{headings.servicesSubtitle}</p>
            </div>

            <div className="med-grid-3">
              {medicalTravelHighlights.map((svc) => (
                <article key={svc.id} className="med-svc-card">
                  <div className="med-svc-card__circle">
                    <TravelServiceIllustration id={svc.id} />
                  </div>
                  <div className="med-svc-card__copy">
                    <h3>{svc.title}</h3>
                    <p>{svc.description}</p>
                  </div>
                </article>
              ))}
            </div>

            <div
              style={{
                marginTop: 28,
                display: 'flex',
                justifyContent: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <Link to="/medical/enquiry?mode=guided" className="med-btn med-btn--primary">
                <span>Start Basic Enquiry</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link to="/medical/travel-assistance" className="med-btn med-btn--outline">
                <span>View All Travel Services</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Multi-Specialty Section — 3-Column Horizontal White Symbol Cards + Red Plus */}
      {vis.specialities !== false && (
        <section className="med-section med-section--soft">
          <div className="container">
            <div className="med-centered-head">
              <span className="med-eyebrow">MULTI-SPECIALTY FOCUS</span>
              <h2 className="med-title">Explore by Medical Speciality</h2>
              <p className="med-subtitle">
                Start with a clinical speciality to explore care pathways and specialist
                facilitation across suitable NABH-accredited hospitals.
              </p>
            </div>

            <div className="med-grid-3">
              {publishedSpecialities.map((spec) => (
                <Link
                  key={spec.id}
                  to={`/medical/specialities/${spec.slug}`}
                  className="med-spec-v2-card"
                  aria-label={`Explore ${spec.name}`}
                >
                  <span className="med-spec-v2-card__plus" aria-hidden="true">
                    <Plus size={14} strokeWidth={2.8} />
                  </span>

                  <div className="med-spec-v2-card__art">
                    <SpecialityIllustration slug={spec.slug} />
                  </div>

                  <div className="med-spec-v2-card__body">
                    <span className="med-spec-v2-card__area">{spec.bodyArea}</span>
                    <h3>{spec.name}</h3>
                    <p>{spec.summary}</p>
                  </div>
                </Link>
              ))}
            </div>

            <div style={{ marginTop: 26, textAlign: 'center' }}>
              <Link to="/medical/specialities" className="med-btn med-btn--outline">
                <span>All Medical Specialities</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Treatments Section — Clean Symbol Cards */}
      {vis.treatments !== false && (
        <section className="med-section">
          <div className="container">
            <div className="med-section-row">
              <div>
                <span className="med-eyebrow">{headings.treatmentsEyebrow}</span>
                <h2 className="med-title">{headings.treatmentsTitle}</h2>
                <p className="med-subtitle">{headings.treatmentsSubtitle}</p>
              </div>
              <Link to="/medical/treatments" className="med-btn med-btn--primary">
                <span>All Treatments</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="med-grid-3">
              {publishedTreatments.map((treatment) => {
                const spec = cms.medical.specialities.find(
                  (s) => s.id === treatment.specialityId
                );
                return (
                  <article key={treatment.id} className="med-treat-card">
                    <div className="med-treat-card__top">
                      <div className="med-treat-card__art">
                        <TreatmentIllustration slug={treatment.slug} />
                      </div>
                      <div className="med-treat-card__body">
                        {spec && <span className="med-badge">{spec.name}</span>}
                        <h3>{treatment.name}</h3>
                        <p>{treatment.shortInfo}</p>
                      </div>
                    </div>

                    <div className="med-treat-card__actions">
                      <Link
                        to={`/medical/treatments/${treatment.slug}`}
                        className="med-btn med-btn--outline"
                      >
                        Details <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                      <Link
                        to={`/medical/enquiry?treatmentId=${encodeURIComponent(
                          treatment.name
                        )}&specialityId=${encodeURIComponent(spec ? spec.name : '')}`}
                        className="med-btn med-btn--primary"
                      >
                        Enquire
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* How Do We Work? — Circular Light-Blue Symbol Steps */}
      {vis.howItWorks !== false && (
        <section className="med-section med-section--soft">
          <div className="container">
            <div className="med-centered-head">
              <span className="med-eyebrow">{headings.journeyEyebrow}</span>
              <h2 className="med-title">How Do We Work?</h2>
              <p className="med-subtitle">{headings.journeySubtitle}</p>
            </div>

            <div className="med-steps-symbol-grid">
              {processSteps.map((st) => (
                <article key={st.step} className="med-step-symbol-card">
                  <div className="med-step-symbol-card__badge">
                    <TravelServiceIllustration id={STEP_SERVICE_MAP[st.step] || 'med-assessment'} />
                    <span className="med-step-symbol-card__num">{st.step}</span>
                  </div>
                  <h3>{st.title}</h3>
                  <p>{st.description}</p>
                </article>
              ))}
            </div>

            <div style={{ marginTop: 26, textAlign: 'center' }}>
              <Link to="/medical/process" className="med-btn med-btn--primary">
                <span>View Full Process Guide</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* NABH Facilitation & Specialist Team Overview */}
      {vis.facilitationOverview !== false && (
        <section className="med-section">
          <div className="container">
            <div className="med-section-row">
              <div>
                <span className="med-eyebrow">ACCREDITED CARE FACILITATION</span>
                <h2 className="med-title">
                  Facilitating Access to NABH-Accredited Care Across India
                </h2>
                <p className="med-subtitle">
                  MedicureTour acts strictly as an independent medical tourism facilitator—not a
                  hospital or physician. We do not display unapproved hospital or doctor profiles.
                </p>
              </div>
              <Link to="/medical/enquiry?mode=guided" className="med-btn med-btn--primary">
                <span>Start Basic Enquiry</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="med-hosp-grid">
              <article className="med-card med-hosp-card" style={{ padding: 24 }}>
                <span className="med-badge">FACILITATION SCOPE</span>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
                  <Building2 size={18} color="#0e5a9e" />
                  <span>NABH-Accredited Hospitals</span>
                </h3>
                <p style={{ marginTop: 8, color: '#43556b', fontSize: '0.92rem' }}>
                  We aim to facilitate care exclusively with suitable NABH-accredited Indian
                  hospitals, subject to verified accreditation and actual hospital arrangements for
                  your case.
                </p>
              </article>

              <article className="med-card med-hosp-card" style={{ padding: 24 }}>
                <span className="med-badge med-badge--teal">SPECIALIST TEAM REVIEW</span>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
                  <Stethoscope size={18} color="#1b8a82" />
                  <span>Doctor Team Record Evaluation</span>
                </h3>
                <p style={{ marginTop: 8, color: '#43556b', fontSize: '0.92rem' }}>
                  After our coordinator reaches out via WhatsApp, email, or phone, your reports are
                  shared via a separate secure channel for review by a specialist medical team.
                </p>
              </article>

              <article className="med-card med-hosp-card" style={{ padding: 24 }}>
                <span className="med-badge">TURNAROUND TARGET</span>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
                  <Clock size={18} color="#0e5a9e" />
                  <span>48-Hour Quotation Target</span>
                </h3>
                <p style={{ marginTop: 8, color: '#43556b', fontSize: '0.92rem' }}>
                  We target providing treatment pathway options and a transparent quotation within
                  48 hours once all required medical records are received, subject to specialist
                  availability.
                </p>
              </article>
            </div>
          </div>
        </section>
      )}

      {/* Connected Travel & Recovery Support */}
      {vis.travelSupport !== false && (
        <section className="med-section med-section--soft" style={{ borderTop: '1px solid #dce5ef' }}>
          <div className="container">
            <div className="med-section-row">
              <div>
                <span className="med-eyebrow">{landing.travelSupportBanner.eyebrow}</span>
                <h2 className="med-title">{landing.travelSupportBanner.title}</h2>
                <p className="med-subtitle">{landing.travelSupportBanner.description}</p>
              </div>
              <Link to="/medical/travel-assistance" className="med-btn med-btn--primary">
                <Compass size={16} aria-hidden="true" />
                <span>Medical Travel Details</span>
              </Link>
            </div>

            <div className="med-travel-strip">
              {medicalTravelHighlights.slice(0, 4).map((item) => (
                <div key={item.id} className="med-travel-strip__item">
                  <div className="med-travel-strip__icon">
                    <DynamicIcon name={item.icon} size={20} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </MedicalLayout>
  );
}
