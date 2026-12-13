import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/components/medical/MedicalLayout';
import DynamicIcon from '@/components/common/DynamicIcon';

export default function MedicalSpecialityDetailPage() {
  const { slug } = useParams();
  const { cms } = useCms();

  const speciality =
    cms.medical.specialities.find((s) => s.slug === slug) || cms.medical.specialities[0];

  const treatments = cms.medical.treatments.filter(
    (t) => t.specialityId === speciality.id && t.published
  );
  const hospitals = cms.medical.hospitals.filter(
    (h) => h.specialityIds.includes(speciality.id) && h.published
  );
  const doctors = cms.medical.doctors.filter(
    (d) => d.specialityId === speciality.id && d.published
  );

  return (
    <MedicalLayout>
      <Helmet>
        <title>
          {speciality.name} | {cms.brand.name}
        </title>
      </Helmet>

      <section className="med-section med-section--soft">
        <div className="container">
          <Link
            to="/medical/specialities"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 16, fontSize: '0.86rem', color: '#0e5a9e', fontWeight: 600 }}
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
              to={`/medical/enquiry?specialityId=${speciality.id}`}
              className="med-btn med-btn--primary"
            >
              <span>Enquire About {speciality.name}</span>
              <ArrowRight size={15} />
            </Link>
            <Link to="/medical/enquiry?mode=guided" className="med-btn med-btn--outline">
              Ask Coordinator for Guidance
            </Link>
          </div>
        </div>
      </section>

      <section className="med-section">
        <div className="container">
          <span className="med-eyebrow">AVAILABLE TREATMENTS</span>
          <h2 className="med-title" style={{ fontSize: '1.65rem', marginBottom: 20 }}>
            Treatments Under {speciality.name}
          </h2>

          <div className="med-spec-grid">
            {treatments.map((treatment) => {
              const waitCount = cms.medical.waitingPeriods.filter(
                (w) => w.treatmentId === treatment.id && w.published
              ).length;
              return (
                <article key={treatment.id} className="med-card med-spec-card">
                  {treatment.isSampleData && (
                    <span className="med-badge med-badge--sample">Sample Treatment Entry</span>
                  )}
                  <h3>{treatment.name}</h3>
                  <p>{treatment.shortInfo}</p>
                  <p style={{ fontSize: '0.8rem', color: '#1b8a82', fontWeight: 600 }}>
                    <Clock size={13} style={{ display: 'inline', marginRight: 4 }} />
                    {waitCount} hospital waiting estimate(s) published
                  </p>
                  <Link
                    to={`/medical/treatments/${treatment.slug}`}
                    className="med-spec-card__link"
                  >
                    View hospitals &amp; waiting periods <ArrowRight size={14} />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="med-section med-section--soft">
        <div className="container">
          <h2 className="med-title" style={{ fontSize: '1.65rem', marginBottom: 20 }}>
            Associated Hospitals &amp; Specialists
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 18 }}>
            {hospitals.map((hospital) => (
              <div key={hospital.id} className="med-card" style={{ padding: 20 }}>
                <span className="med-badge">Hospital</span>
                <h3 style={{ marginTop: 8, fontSize: '1.05rem' }}>{hospital.name}</h3>
                <p style={{ fontSize: '0.84rem', color: '#43556b', margin: '6px 0 14px' }}>
                  {hospital.location}
                </p>
                <Link to={`/medical/hospitals/${hospital.slug}`} className="med-btn med-btn--outline">
                  View Hospital Profile
                </Link>
              </div>
            ))}

            {doctors.map((doctor) => (
              <div key={doctor.id} className="med-card" style={{ padding: 20 }}>
                <span className="med-badge med-badge--teal">Specialist</span>
                <h3 style={{ marginTop: 8, fontSize: '1.05rem' }}>{doctor.name}</h3>
                <p style={{ fontSize: '0.84rem', color: '#43556b', margin: '6px 0 14px' }}>
                  {doctor.location}
                </p>
                <Link to={`/medical/doctors/${doctor.slug}`} className="med-btn med-btn--outline">
                  View Doctor Profile
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MedicalLayout>
  );
}
