import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, Info } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/components/medical/MedicalLayout';

export default function MedicalTreatmentDetailPage() {
  const { slug } = useParams();
  const { cms } = useCms();

  const treatment =
    cms.medical.treatments.find((t) => t.slug === slug) || cms.medical.treatments[0];
  const speciality = cms.medical.specialities.find((s) => s.id === treatment.specialityId);
  const hospitals = cms.medical.hospitals.filter((h) => treatment.hospitalIds.includes(h.id));
  const doctors = cms.medical.doctors.filter((d) => treatment.doctorIds.includes(d.id));

  return (
    <MedicalLayout>
      <Helmet>
        <title>
          {treatment.name} | {cms.brand.name}
        </title>
      </Helmet>

      <section className="med-section med-section--soft">
        <div className="container">
          <Link
            to="/medical/treatments"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 14, fontSize: '0.86rem', color: '#0e5a9e', fontWeight: 600 }}
          >
            <ArrowLeft size={15} /> All Treatments
          </Link>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            {speciality && <span className="med-badge">{speciality.name}</span>}
            {treatment.isSampleData && (
              <span className="med-badge med-badge--sample">Sample Treatment Record</span>
            )}
          </div>

          <h1 className="med-title">{treatment.name}</h1>
          <p className="med-subtitle">{treatment.overview}</p>

          <div style={{ marginTop: 22, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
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
          <span className="med-eyebrow">HOSPITAL COMPARISON &amp; WAITING ESTIMATES</span>
          <h2 className="med-title" style={{ fontSize: '1.7rem', marginBottom: 10 }}>
            Hospitals Offering {treatment.name}
          </h2>
          <p className="med-subtitle" style={{ marginBottom: 24 }}>
            <Info size={14} style={{ display: 'inline', marginRight: 6 }} />
            Waiting periods below are independently published per hospital by MedicureTour. They
            are agency estimates—not guaranteed treatment dates—and require confirmation via
            hospital coordination.
          </p>

          <div className="med-hosp-grid">
            {hospitals.map((hospital) => {
              const waitRecord = cms.medical.waitingPeriods.find(
                (w) => w.hospitalId === hospital.id && w.treatmentId === treatment.id && w.published
              );

              return (
                <article key={hospital.id} className="med-card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {hospital.isSampleData && (
                    <span className="med-badge med-badge--sample">Sample Hospital</span>
                  )}
                  <h3 style={{ fontSize: '1.1rem' }}>{hospital.name}</h3>
                  <p style={{ fontSize: '0.84rem', color: '#0e5a9e', fontWeight: 600 }}>
                    {hospital.location}
                  </p>

                  {waitRecord ? (
                    <div className="med-wait-box">
                      <div className="med-wait-box__label">
                        <Clock size={12} style={{ display: 'inline', marginRight: 4 }} />
                        Agency-Published Waiting Period
                      </div>
                      <div className="med-wait-box__value">{waitRecord.estimatedWait}</div>
                      <div className="med-wait-box__note">
                        {waitRecord.notes} (Updated: {waitRecord.updatedAt})
                      </div>
                    </div>
                  ) : (
                    <div className="med-wait-box">
                      <div className="med-wait-box__label">Waiting Period</div>
                      <div className="med-wait-box__value">Confirmed upon coordination</div>
                    </div>
                  )}

                  <div style={{ marginTop: 'auto', paddingTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Link
                      to={`/medical/hospitals/${hospital.slug}`}
                      className="med-btn med-btn--outline"
                    >
                      Hospital Profile
                    </Link>
                    <Link
                      to={`/medical/enquiry?treatmentId=${treatment.id}&hospitalId=${hospital.id}&specialityId=${treatment.specialityId}`}
                      className="med-btn med-btn--primary"
                    >
                      Select &amp; Enquire <ArrowRight size={14} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {doctors.length > 0 && (
        <section className="med-section med-section--soft">
          <div className="container">
            <h2 className="med-title" style={{ fontSize: '1.6rem', marginBottom: 18 }}>
              Associated Specialists
            </h2>
            <div className="med-spec-grid">
              {doctors.map((doc) => (
                <article key={doc.id} className="med-card" style={{ padding: 20 }}>
                  <span className="med-badge med-badge--sample">Sample Specialist Profile</span>
                  <h3 style={{ marginTop: 8, fontSize: '1.05rem' }}>{doc.name}</h3>
                  <p style={{ fontSize: '0.84rem', color: '#43556b', margin: '6px 0 14px' }}>
                    {doc.location}
                  </p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Link to={`/medical/doctors/${doc.slug}`} className="med-btn med-btn--outline">
                      View Profile
                    </Link>
                    <Link
                      to={`/medical/enquiry?treatmentId=${treatment.id}&doctorId=${doc.id}&hospitalId=${doc.hospitalId}`}
                      className="med-btn med-btn--primary"
                    >
                      Enquire
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </MedicalLayout>
  );
}
