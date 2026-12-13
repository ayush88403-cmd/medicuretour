import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Compass, Info, Search, Stethoscope } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/components/medical/MedicalLayout';
import DynamicIcon from '@/components/common/DynamicIcon';
import SmartImage from '@/components/common/SmartImage';
import './MedicalLandingPage.scss';

export default function MedicalLandingPage() {
  const { cms, resolveMedia } = useCms();
  const { landing, medicalTravelHighlights, processSteps } = cms.medical.pageConfig;
  const heroMedia = resolveMedia(landing.heroMediaId);

  const publishedSpecialities = cms.medical.specialities.filter((s) => s.published);
  const publishedHospitals = cms.medical.hospitals.filter((h) => h.published);

  return (
    <MedicalLayout>
      <Helmet>
        <title>Medical + Travel Logistics | {cms.brand.name}</title>
        <meta
          name="description"
          content="Explore Indian hospitals, doctors, treatments, and agency-published estimated waiting periods—or request guided patient coordination."
        />
      </Helmet>

      {/* Hero + Two Equally Prominent Patient Pathways */}
      <section className="med-landing-hero">
        <div className="med-landing-hero__bg" aria-hidden="true">
          <SmartImage
            src={heroMedia.url}
            fallbackSrc={heroMedia.fallbackUrl}
            alt={heroMedia.alt}
            className="med-landing-hero__img"
          />
          <div className="med-landing-hero__scrim" />
        </div>

        <div className="container med-landing-hero__inner">
          <div className="med-landing-hero__head">
            <span className="med-eyebrow">{landing.eyebrow}</span>
            <h1>{landing.title}</h1>
            <p>{landing.subtitle}</p>
          </div>

          <div className="med-pathways">
            {/* OPTION 1 */}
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
                  <span>Browse specialities &amp; treatments</span>
                </li>
                <li>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>Filter hospitals &amp; doctors by city or speciality</span>
                </li>
                <li>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>View hospital-specific estimated waiting periods</span>
                </li>
              </ul>
              <div className="med-pathway-card__actions">
                <Link to="/medical/hospitals" className="med-btn med-btn--primary">
                  <span>{landing.pathwayOne.ctaLabel}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link to="/medical/doctors" className="med-btn med-btn--outline">
                  <span>{landing.pathwayOne.secondaryLabel}</span>
                </Link>
              </div>
            </article>

            {/* OPTION 2 */}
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
                  <span>Describe symptoms, condition &amp; optional medical history</span>
                </li>
                <li>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>Upload scans &amp; reports to private encrypted storage</span>
                </li>
                <li>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>Receive coordinator-curated hospital &amp; doctor options</span>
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
                  <span>How Coordination Works</span>
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Specialities Discovery */}
      <section className="med-section">
        <div className="container">
          <div className="med-section-row">
            <div>
              <span className="med-eyebrow">CLINICAL SPECIALITIES</span>
              <h2 className="med-title">Explore by Medical Speciality</h2>
              <p className="med-subtitle">
                Start with a medical department to see relevant treatments, associated hospitals,
                waiting estimates, and specialists.
              </p>
            </div>
            <Link to="/medical/specialities" className="med-btn med-btn--outline">
              <span>All Specialities</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="med-spec-grid">
            {publishedSpecialities.map((spec) => (
              <Link
                key={spec.id}
                to={`/medical/specialities/${spec.slug}`}
                className="med-card med-spec-card"
              >
                <div className="med-spec-card__icon">
                  <DynamicIcon name={spec.icon} size={22} />
                </div>
                <span className="med-spec-card__area">{spec.bodyArea}</span>
                <h3>{spec.name}</h3>
                <p>{spec.summary}</p>
                <span className="med-spec-card__link">
                  Explore treatments &amp; hospitals <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Hospitals + Waiting Period Estimate Preview */}
      <section className="med-section med-section--soft">
        <div className="container">
          <div className="med-section-row">
            <div>
              <span className="med-eyebrow">HOSPITAL DISCOVERY</span>
              <h2 className="med-title">Partner Hospital Directory</h2>
              <p className="med-subtitle">
                Each hospital profile displays facilities, associated specialists, and
                hospital-specific estimated waiting periods published by our agency.
              </p>
            </div>
            <Link to="/medical/hospitals" className="med-btn med-btn--primary">
              <span>Search All Hospitals</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="med-hosp-grid">
            {publishedHospitals.map((hospital) => {
              const media = resolveMedia(hospital.mediaId);
              const waits = cms.medical.waitingPeriods.filter(
                (w) => w.hospitalId === hospital.id && w.published
              );
              return (
                <article key={hospital.id} className="med-card med-hosp-card">
                  <div className="med-hosp-card__media">
                    <SmartImage
                      src={media.url}
                      fallbackSrc={media.fallbackUrl}
                      alt={media.alt}
                      isPlaceholder={media.isPlaceholder}
                      placeholderBadge={media.isPlaceholder ? 'Illustrative Facility Photo' : ''}
                    />
                  </div>
                  <div className="med-hosp-card__body">
                    {hospital.isSampleData && (
                      <span className="med-badge med-badge--sample">Sample Development Profile</span>
                    )}
                    <h3>{hospital.name}</h3>
                    <p className="med-hosp-card__loc">{hospital.location}</p>
                    <p className="med-hosp-card__overview">{hospital.overview}</p>

                    {waits[0] && (
                      <div className="med-wait-box">
                        <div className="med-wait-box__label">
                          <Clock size={12} style={{ display: 'inline', marginRight: 4 }} />
                          Sample Waiting Estimate
                        </div>
                        <div className="med-wait-box__value">{waits[0].estimatedWait}</div>
                      </div>
                    )}

                    <div className="med-hosp-card__actions">
                      <Link
                        to={`/medical/hospitals/${hospital.slug}`}
                        className="med-btn med-btn--outline"
                      >
                        View Hospital Profile
                      </Link>
                      <Link
                        to={`/medical/enquiry?hospitalId=${hospital.id}`}
                        className="med-btn med-btn--primary"
                      >
                        Enquire
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Connected Travel & Recovery Support */}
      <section className="med-section">
        <div className="container">
          <div className="med-section-row">
            <div>
              <span className="med-eyebrow">{landing.travelSupportBanner.eyebrow}</span>
              <h2 className="med-title">{landing.travelSupportBanner.title}</h2>
              <p className="med-subtitle">{landing.travelSupportBanner.description}</p>
            </div>
            <Link to="/medical/travel-assistance" className="med-btn med-btn--outline">
              <Compass size={16} aria-hidden="true" />
              <span>Medical Travel Details</span>
            </Link>
          </div>

          <div className="med-travel-strip">
            {medicalTravelHighlights.map((item) => (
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

      {/* Coordination Steps */}
      <section className="med-section med-section--muted">
        <div className="container">
          <span className="med-eyebrow">PATIENT JOURNEY</span>
          <h2 className="med-title">How MedicureTour Coordination Works</h2>
          <p className="med-subtitle">
            Medical treatment is never an instant automated booking—we confirm clinical review and
            availability before any travel or payment steps begin.
          </p>

          <div className="med-steps-grid">
            {processSteps.map((st) => (
              <div key={st.step} className="med-step-card">
                <span className="med-step-card__num">{st.step}</span>
                <h3>{st.title}</h3>
                <p>{st.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MedicalLayout>
  );
}
