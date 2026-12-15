import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/layouts/MedicalLayout';
import DynamicIcon from '@/components/common/DynamicIcon';

export default function MedicalSpecialityDetailPage() {
  const { slug } = useParams();
  const { cms } = useCms();

  const speciality =
    cms.medical.specialities.find((s) => s.slug === slug) || cms.medical.specialities[0];

  const treatments = cms.medical.treatments.filter(
    (t) => t.specialityId === speciality.id && t.published
  );

  return (
    <MedicalLayout>
      <Helmet>
        <title>
          {speciality.name} | {cms.brand.name}
        </title>
        <meta name="description" content={speciality.summary} />
      </Helmet>

      <section className="med-section med-section--soft">
        <div className="container">
          <Link
            to="/medical/specialities"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              marginBottom: 16,
              fontSize: '0.86rem',
              color: '#0e5a9e',
              fontWeight: 600,
            }}
          >
            <ArrowLeft size={15} /> All Specialities
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
            <div className="med-spec-card__icon" style={{ marginBottom: 0 }}>
              <DynamicIcon name={speciality.icon} size={22} />
            </div>
            <span className="med-badge med-badge--teal">{speciality.bodyArea}</span>
          </div>

          <h1 className="med-title">{speciality.name}</h1>
          <p className="med-subtitle">{speciality.description}</p>

          <div style={{ marginTop: 22, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link
              to={`/medical/enquiry?specialityId=${encodeURIComponent(speciality.name)}`}
              className="med-btn med-btn--primary"
            >
              <span>Enquire About {speciality.name}</span>
              <ArrowRight size={15} />
            </Link>
            <Link to="/medical/enquiry?mode=guided" className="med-btn med-btn--outline">
              Request Specialist Assessment
            </Link>
          </div>
        </div>
      </section>

      <section className="med-section">
        <div className="container">
          <span className="med-eyebrow">CARE PATHWAYS</span>
          <h2 className="med-title" style={{ fontSize: '1.65rem', marginBottom: 20 }}>
            Treatments Under {speciality.name}
          </h2>

          {treatments.length === 0 ? (
            <div className="med-card" style={{ padding: 24 }}>
              <p style={{ color: '#43556b', fontSize: '0.94rem' }}>
                Submit a basic enquiry for {speciality.name}. Our team will follow up via WhatsApp,
                email, or phone to arrange secure sharing of your records for specialist assessment
                targeting a 48-hour quotation turnaround (subject to required records and specialist
                availability).
              </p>
            </div>
          ) : (
            <div className="med-spec-grid">
              {treatments.map((treatment) => (
                <article key={treatment.id} className="med-card med-spec-card">
                  <h3>{treatment.name}</h3>
                  <p>{treatment.shortInfo}</p>
                  <Link
                    to={`/medical/treatments/${treatment.slug}`}
                    className="med-spec-card__link"
                  >
                    View care pathway &amp; process <ArrowRight size={14} />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="med-section med-section--soft">
        <div className="container">
          <div className="med-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={20} color="#1b8a82" />
              <h2 style={{ fontSize: '1.25rem' }}>
                NABH-Accredited Facilitation &amp; 48-Hour Specialist Evaluation
              </h2>
            </div>
            <p style={{ fontSize: '0.92rem', color: '#43556b', maxWidth: '72ch' }}>
              MedicureTour is a medical tourism facilitator, not a hospital or physician. Following
              your basic enquiry, our coordinators contact you privately to arrange secure sharing
              of your medical records for assessment by a specialist team targeting a quotation within
              48 hours across suitable NABH-accredited hospital options (subject to verification,
              required records, and specialist availability).
            </p>
          </div>
        </div>
      </section>
    </MedicalLayout>
  );
}
