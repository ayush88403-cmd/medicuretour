import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/components/medical/MedicalLayout';
import SmartImage from '@/components/common/SmartImage';

export default function MedicalProcessPage() {
  const { cms, resolveMedia } = useCms();
  const { processSteps } = cms.medical.pageConfig;

  return (
    <MedicalLayout>
      <Helmet>
        <title>Patient Assistance Process | {cms.brand.name}</title>
      </Helmet>

      <section className="med-section med-section--soft">
        <div className="container">
          <span className="med-eyebrow">PATIENT ASSISTANCE PROCESS</span>
          <h1 className="med-title">Transparent Medical Coordination, Step by Step</h1>
          <p className="med-subtitle">
            Medical treatment is never treated as an instant automated checkout. Every stage is
            reviewed by human coordinators with hospital confirmation before travel or payment.
          </p>

          <div className="med-journey-grid" style={{ marginTop: 32 }}>
            {processSteps.map((step) => {
              const media = resolveMedia(step.mediaId);
              return (
                <article key={step.step} className="med-card med-journey-card">
                  <div className="med-journey-card__img">
                    <SmartImage
                      src={media.url}
                      fallbackSrc={media.fallbackUrl}
                      alt={media.alt}
                      loading="lazy"
                    />
                    <span className="med-journey-card__num">{step.step}</span>
                  </div>
                  <div className="med-journey-card__body">
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="med-section">
        <div className="container">
          <div className="med-card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ShieldCheck size={22} color="#1b8a82" />
              <h2 style={{ fontSize: '1.3rem' }}>Confirmation &amp; Payment Readiness Policy</h2>
            </div>
            <p style={{ fontSize: '0.92rem', color: '#43556b', maxWidth: '72ch' }}>
              {cms.admin.paymentConfig.refundPolicySummary}
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/medical/enquiry?mode=guided" className="med-btn med-btn--primary">
                <span>Start Medical Enquiry</span>
                <ArrowRight size={15} />
              </Link>
              <Link to="/medical/travel-assistance" className="med-btn med-btn--outline">
                Explore Medical Travel Support
              </Link>
            </div>
          </div>
        </div>
      </section>
    </MedicalLayout>
  );
}
