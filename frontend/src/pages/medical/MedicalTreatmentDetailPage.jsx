import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/layouts/MedicalLayout';

export default function MedicalTreatmentDetailPage() {
  const { slug } = useParams();
  const { cms } = useCms();

  const treatment =
    cms.medical.treatments.find((t) => t.slug === slug) || cms.medical.treatments[0];
  const speciality = cms.medical.specialities.find((s) => s.id === treatment.specialityId);

  return (
    <MedicalLayout>
      <Helmet>
        <title>
          {treatment.name} | {cms.brand.name}
        </title>
        <meta name="description" content={treatment.shortInfo} />
      </Helmet>

      <section className="med-section med-section--soft">
        <div className="container">
          <Link
            to="/medical/treatments"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              marginBottom: 14,
              fontSize: '0.86rem',
              color: '#0e5a9e',
              fontWeight: 600,
            }}
          >
            <ArrowLeft size={15} /> All Treatments
          </Link>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            {speciality && <span className="med-badge">{speciality.name}</span>}
          </div>

          <h1 className="med-title">{treatment.name}</h1>
          <p className="med-subtitle">{treatment.overview}</p>

          <div
            style={{
              marginTop: 22,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 16,
            }}
          >
            <div className="med-card" style={{ padding: 18 }}>
              <strong style={{ fontSize: '0.82rem', color: '#0e5a9e' }}>Indicative Stay</strong>
              <p style={{ marginTop: 4, fontSize: '0.9rem' }}>{treatment.typicalHospitalStay}</p>
            </div>
            <div className="med-card" style={{ padding: 18 }}>
              <strong style={{ fontSize: '0.82rem', color: '#1b8a82' }}>
                Recovery &amp; Travel Considerations
              </strong>
              <p style={{ marginTop: 4, fontSize: '0.9rem' }}>{treatment.recoveryConsiderations}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="med-section">
        <div className="container">
          <span className="med-eyebrow">FACILITATION &amp; ASSESSMENT PROCESS</span>
          <h2 className="med-title" style={{ fontSize: '1.7rem', marginBottom: 12 }}>
            How MedicureTour Facilitates {treatment.name}
          </h2>
          <p className="med-subtitle" style={{ marginBottom: 24 }}>
            MedicureTour is a medical tourism facilitator—not a hospital or physician. We facilitate
            access to suitable NABH-accredited Indian hospitals subject to verified accreditation
            and actual arrangements.
          </p>

          <div className="med-card" style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ShieldCheck size={20} color="#1b8a82" />
              <h3 style={{ fontSize: '1.1rem' }}>
                Specialist Team Review &amp; 48-Hour Quotation Target
              </h3>
            </div>
            <p style={{ fontSize: '0.92rem', color: '#43556b', maxWidth: '72ch' }}>
              Start by submitting a basic enquiry. Our team will reach out via WhatsApp, email, or
              phone to arrange a separate secure channel for your diagnostic reports. Our specialist
              doctor team then assesses your records targeting options and a quotation within 48 hours,
              subject to required medical records and specialist availability.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link
                to={`/medical/enquiry?treatmentId=${encodeURIComponent(
                  treatment.name
                )}&specialityId=${encodeURIComponent(speciality ? speciality.name : '')}`}
                className="med-btn med-btn--primary"
              >
                <span>Submit Basic Enquiry</span>
                <ArrowRight size={15} />
              </Link>
              <Link to="/medical/process" className="med-btn med-btn--outline">
                View Full 5-Step Process
              </Link>
            </div>
          </div>
        </div>
      </section>
    </MedicalLayout>
  );
}
