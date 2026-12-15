import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/layouts/MedicalLayout';
import { TravelServiceIllustration } from '@/components/medical/MedicalIllustrations';
import './MedicalCatalogPages.scss';

const STEP_SERVICE_MAP = {
  '01': 'med-assessment',
  '02': 'med-pretravel',
  '03': 'med-hospital',
  '04': 'med-airport',
  '05': 'med-recovery',
};

export default function MedicalProcessPage() {
  const { cms } = useCms();
  const { processSteps } = cms.medical.pageConfig;

  return (
    <MedicalLayout>
      <Helmet>
        <title>Patient Assistance Process | {cms.brand.name}</title>
        <meta
          name="description"
          content="Step-by-step medical tourism facilitation: Web3Forms basic enquiry, WhatsApp/phone outreach, secure record sharing, and 48-hour specialist quotation target."
        />
      </Helmet>

      <section className="med-section med-section--soft">
        <div className="container">
          <div className="med-centered-head">
            <span className="med-eyebrow">HOW DO WE WORK?</span>
            <h1 className="med-title">Transparent Medical Facilitation, Step by Step</h1>
            <p className="med-subtitle">
              MedicureTour acts strictly as your facilitation partner—not a hospital or medical
              provider. Every case starts with a basic enquiry, followed by WhatsApp, email, or
              phone outreach, separate secure report sharing, and specialist team evaluation
              targeting a 48-hour quotation turnaround (subject to complete records and specialist
              availability).
            </p>
          </div>

          <div className="med-steps-symbol-grid">
            {processSteps.map((step) => (
              <article key={step.step} className="med-step-symbol-card">
                <div className="med-step-symbol-card__badge">
                  <TravelServiceIllustration id={STEP_SERVICE_MAP[step.step] || 'med-assessment'} />
                  <span className="med-step-symbol-card__num">{step.step}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="med-section">
        <div className="container">
          <div
            className="med-card"
            style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 14 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ShieldCheck size={22} color="#1b8a82" />
              <h2 style={{ fontSize: '1.3rem' }}>Confirmation &amp; Facilitation Policy</h2>
            </div>
            <p style={{ fontSize: '0.92rem', color: '#43556b', maxWidth: '72ch' }}>
              {cms.medical.pageConfig.paymentPolicySummary}
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/medical/enquiry?mode=guided" className="med-btn med-btn--primary">
                <span>Start Basic Enquiry</span>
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
