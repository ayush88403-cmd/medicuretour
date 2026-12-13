import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Compass, Info, Search, Stethoscope } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/components/medical/MedicalLayout';
import QuickMedicalEnquiryCard from '@/components/medical/QuickMedicalEnquiryCard';
import DynamicIcon from '@/components/common/DynamicIcon';
import SmartImage from '@/components/common/SmartImage';
import './MedicalLandingPage.scss';

export default function MedicalLandingPage() {
  const { cms, resolveMedia } = useCms();
  const {
    landing,
    patientServices,
    medicalTravelHighlights,
    processSteps,
  } = cms.medical.pageConfig;

  const heroMedia = resolveMedia(landing.heroMediaId);
  const travelBgMedia = resolveMedia(landing.travelSupportBanner.backgroundMediaId);
  const vis = landing.sectionVisibility || {};
  const headings = landing.sectionHeadings || {};

  const publishedSpecialities = cms.medical.specialities.filter((s) => s.published);
  const publishedTreatments = cms.medical.treatments.filter((t) => t.published);
  const publishedHospitals = cms.medical.hospitals.filter((h) => h.published);
  const publishedDoctors = cms.medical.doctors.filter((d) => d.published).slice(0, 3);

  return (
    <MedicalLayout>
      <Helmet>
        <title>Medical + Travel Logistics | {cms.brand.name}</title>
        <meta
          name="description"
          content="Medical treatment with personalised care: explore Indian hospitals, doctors, treatments, waiting estimates, and coordinated patient travel."
        />
      </Helmet>

      {/* Rich Photographic Hero with Right-Side Enquiry Card */}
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
              <Link to="/medical/hospitals" className="med-btn med-btn--primary">
                <span>Browse Hospitals &amp; Treatments</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/medical/enquiry?mode=guided" className="med-btn med-btn--teal">
                <span>Help Me Find a Hospital</span>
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

      {/* Two Equally Prominent Patient Pathways */}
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

      {/* Image-Rich Patient Services */}
      {vis.services !== false && (
        <section className="med-section">
          <div className="container">
            <div className="med-section-row">
              <div>
                <span className="med-eyebrow">{headings.servicesEyebrow}</span>
                <h2 className="med-title">{headings.servicesTitle}</h2>
                <p className="med-subtitle">{headings.servicesSubtitle}</p>
              </div>
              <Link to="/medical/travel-assistance" className="med-btn med-btn--outline">
                <span>View All Support Services</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="med-photo-grid-4">
              {patientServices.map((svc) => {
                const media = resolveMedia(svc.mediaId);
                return (
                  <article key={svc.id} className="med-card med-photo-card">
                    <div className="med-photo-card__img">
                      <SmartImage
                        src={media.url}
                        fallbackSrc={media.fallbackUrl}
                        alt={media.alt}
                        loading="lazy"
                      />
                      <span className="med-photo-card__badge">
                        <DynamicIcon name={svc.icon} size={16} />
                      </span>
                    </div>
                    <div className="med-photo-card__body">
                      <h3>{svc.title}</h3>
                      <p>{svc.description}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Specialities With Genuine Clinical Imagery */}
      {vis.specialities !== false && (
        <section className="med-section med-section--soft">
          <div className="container">
            <div className="med-section-row">
              <div>
                <span className="med-eyebrow">CLINICAL SPECIALITIES</span>
                <h2 className="med-title">Explore by Medical Speciality</h2>
                <p className="med-subtitle">
                  Start with a medical department to explore relevant treatments, associated
                  hospitals, waiting estimates, and specialists.
                </p>
              </div>
              <Link to="/medical/specialities" className="med-btn med-btn--outline">
                <span>All Specialities</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="med-spec-grid">
              {publishedSpecialities.map((spec) => {
                const media = resolveMedia(spec.mediaId);
                return (
                  <Link
                    key={spec.id}
                    to={`/medical/specialities/${spec.slug}`}
                    className="med-card med-spec-photo-card"
                  >
                    <div className="med-spec-photo-card__media">
                      <SmartImage
                        src={media.url}
                        fallbackSrc={media.fallbackUrl}
                        alt={media.alt}
                        loading="lazy"
                      />
                      <div className="med-spec-photo-card__icon">
                        <DynamicIcon name={spec.icon} size={20} />
                      </div>
                    </div>
                    <div className="med-spec-photo-card__body">
                      <span className="med-spec-card__area">{spec.bodyArea}</span>
                      <h3>{spec.name}</h3>
                      <p>{spec.summary}</p>
                      <span className="med-spec-card__link">
                        Explore treatments &amp; hospitals <ArrowRight size={14} />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Treatments Showcase */}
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

            <div className="med-photo-grid-4">
              {publishedTreatments.map((treatment) => {
                const media = resolveMedia(treatment.mediaId);
                const spec = cms.medical.specialities.find(
                  (s) => s.id === treatment.specialityId
                );
                const waits = cms.medical.waitingPeriods.filter(
                  (w) => w.treatmentId === treatment.id && w.published
                );
                return (
                  <article key={treatment.id} className="med-card med-photo-card">
                    <div className="med-photo-card__img">
                      <SmartImage
                        src={media.url}
                        fallbackSrc={media.fallbackUrl}
                        alt={media.alt}
                        loading="lazy"
                      />
                    </div>
                    <div className="med-photo-card__body">
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        {spec && <span className="med-badge">{spec.name}</span>}
                      </div>
                      <h3>{treatment.name}</h3>
                      <p>{treatment.shortInfo}</p>
                      {waits[0] && (
                        <div className="med-mini-wait">
                          <Clock size={12} />
                          <span>{waits[0].estimatedWait}</span>
                        </div>
                      )}
                      <div className="med-photo-card__actions">
                        <Link
                          to={`/medical/treatments/${treatment.slug}`}
                          className="med-btn med-btn--outline"
                        >
                          Details
                        </Link>
                        <Link
                          to={`/medical/enquiry?treatmentId=${treatment.id}&specialityId=${treatment.specialityId}`}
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
      )}

      {/* Visual Step-by-Step Patient Journey */}
      {vis.howItWorks !== false && (
        <section className="med-section med-section--muted">
          <div className="container">
            <div className="med-section-row">
              <div>
                <span className="med-eyebrow">{headings.journeyEyebrow}</span>
                <h2 className="med-title">{headings.journeyTitle}</h2>
                <p className="med-subtitle">{headings.journeySubtitle}</p>
              </div>
              <Link to="/medical/process" className="med-btn med-btn--outline">
                <span>Full Process Guide</span>
              </Link>
            </div>

            <div className="med-journey-grid">
              {processSteps.map((st) => {
                const media = resolveMedia(st.mediaId);
                return (
                  <article key={st.step} className="med-card med-journey-card">
                    <div className="med-journey-card__img">
                      <SmartImage
                        src={media.url}
                        fallbackSrc={media.fallbackUrl}
                        alt={media.alt}
                        loading="lazy"
                      />
                      <span className="med-journey-card__num">{st.step}</span>
                    </div>
                    <div className="med-journey-card__body">
                      <h3>{st.title}</h3>
                      <p>{st.description}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Hospital Network */}
      {vis.hospitals !== false && (
        <section className="med-section">
          <div className="container">
            <div className="med-section-row">
              <div>
                <span className="med-eyebrow">HOSPITAL NETWORK</span>
                <h2 className="med-title">Explore Hospitals &amp; Waiting Estimates</h2>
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
                          View Hospital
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
      )}

      {/* Doctors Preview */}
      {vis.doctors !== false && (
        <section className="med-section med-section--soft">
          <div className="container">
            <div className="med-section-row">
              <div>
                <span className="med-eyebrow">SPECIALIST NETWORK</span>
                <h2 className="med-title">Consultants &amp; Medical Teams</h2>
                <p className="med-subtitle">
                  Doctor profiles link directly to hospital affiliations and treatments. Sample
                  profiles await verified client-supplied physician photography and credentials.
                </p>
              </div>
              <Link to="/medical/doctors" className="med-btn med-btn--outline">
                <span>All Doctors</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="med-hosp-grid">
              {publishedDoctors.map((doctor) => {
                const media = resolveMedia(doctor.mediaId);
                const spec = cms.medical.specialities.find((s) => s.id === doctor.specialityId);
                const hosp = cms.medical.hospitals.find((h) => h.id === doctor.hospitalId);
                return (
                  <article key={doctor.id} className="med-card med-hosp-card">
                    <div className="med-hosp-card__media" style={{ height: 220 }}>
                      <SmartImage
                        src={media.url}
                        fallbackSrc={media.fallbackUrl}
                        alt={media.alt}
                        isPlaceholder={media.isPlaceholder}
                        placeholderBadge={media.isPlaceholder ? 'Awaiting Verified Doctor Photo' : ''}
                      />
                    </div>
                    <div className="med-hosp-card__body">
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {spec && <span className="med-badge">{spec.name}</span>}
                        {doctor.isSampleData && (
                          <span className="med-badge med-badge--sample">Sample Profile</span>
                        )}
                      </div>
                      <h3>{doctor.name}</h3>
                      <p className="med-hosp-card__loc">{hosp ? hosp.name : doctor.location}</p>
                      <p className="med-hosp-card__overview">{doctor.qualifications}</p>
                      <div className="med-hosp-card__actions">
                        <Link
                          to={`/medical/doctors/${doctor.slug}`}
                          className="med-btn med-btn--outline"
                        >
                          View Profile
                        </Link>
                        <Link
                          to={`/medical/enquiry?doctorId=${doctor.id}&hospitalId=${doctor.hospitalId}`}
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
      )}

      {/* Connected Travel & Recovery Support */}
      {vis.travelSupport !== false && (
        <section className="med-section med-travel-banner">
          <div className="med-travel-banner__bg" aria-hidden="true">
            <SmartImage
              src={travelBgMedia.url}
              fallbackSrc={travelBgMedia.fallbackUrl}
              alt={travelBgMedia.alt}
              loading="lazy"
            />
            <div className="med-travel-banner__scrim" />
          </div>

          <div className="container" style={{ position: 'relative', zIndex: 1 }}>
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
      )}
    </MedicalLayout>
  );
}
