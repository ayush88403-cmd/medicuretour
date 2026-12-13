import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Building2, Clock, GraduationCap, MapPin } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/components/medical/MedicalLayout';
import SmartImage from '@/components/common/SmartImage';

export default function MedicalDoctorDetailPage() {
  const { slug } = useParams();
  const { cms, resolveMedia } = useCms();

  const doctor =
    cms.medical.doctors.find((d) => d.slug === slug) || cms.medical.doctors[0];
  const media = resolveMedia(doctor.mediaId);
  const speciality = cms.medical.specialities.find((s) => s.id === doctor.specialityId);
  const hospital = cms.medical.hospitals.find((h) => h.id === doctor.hospitalId);
  const treatments = cms.medical.treatments.filter((t) => doctor.treatmentIds.includes(t.id));

  return (
    <MedicalLayout>
      <Helmet>
        <title>
          {doctor.name} | {cms.brand.name}
        </title>
      </Helmet>

      <section className="med-section med-section--soft">
        <div className="container">
          <Link
            to="/medical/doctors"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 18, fontSize: '0.86rem', color: '#0e5a9e', fontWeight: 600 }}
          >
            <ArrowLeft size={15} /> Back to Doctor Directory
          </Link>

          <div className="med-doctor-hero-grid">
            <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid #dce5ef', height: 320, background: '#edf3f8' }}>
              <SmartImage
                src={media.url}
                fallbackSrc={media.fallbackUrl}
                alt={media.alt}
                isPlaceholder={media.isPlaceholder}
                placeholderBadge={media.isPlaceholder ? 'Awaiting Verified Doctor Photo' : ''}
                className="med-detail-img"
              />
            </div>

            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                {speciality && <span className="med-badge">{speciality.name}</span>}
                {doctor.isSampleData && (
                  <span className="med-badge med-badge--sample">
                    {doctor.verificationLabel}
                  </span>
                )}
              </div>

              <h1 className="med-title">{doctor.name}</h1>

              <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8, color: '#43556b', fontSize: '0.92rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <GraduationCap size={16} color="#0e5a9e" />
                  <strong>Qualifications:</strong> {doctor.qualifications}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Clock size={16} color="#0e5a9e" />
                  <strong>Experience:</strong> {doctor.experience}
                </span>
                {hospital && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Building2 size={16} color="#1b8a82" />
                    <strong>Hospital Affiliation:</strong>{' '}
                    <Link
                      to={`/medical/hospitals/${hospital.slug}`}
                      style={{ color: '#0e5a9e', textDecoration: 'underline' }}
                    >
                      {hospital.name}
                    </Link>
                  </span>
                )}
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MapPin size={16} color="#1b8a82" />
                  <strong>Location:</strong> {doctor.location}
                </span>
              </div>

              <p className="med-subtitle" style={{ marginTop: 16 }}>
                {doctor.bio}
              </p>

              <div style={{ marginTop: 22, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <Link
                  to={`/medical/enquiry?doctorId=${doctor.id}&hospitalId=${doctor.hospitalId}&specialityId=${doctor.specialityId}`}
                  className="med-btn med-btn--primary"
                >
                  <span>Submit Enquiry With This Profile</span>
                  <ArrowRight size={15} />
                </Link>
                {hospital && (
                  <Link
                    to={`/medical/hospitals/${hospital.slug}`}
                    className="med-btn med-btn--outline"
                  >
                    View Affiliated Hospital
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="med-section">
        <div className="container">
          <h2 className="med-title" style={{ fontSize: '1.6rem', marginBottom: 18 }}>
            Associated Treatments &amp; Hospital Waiting Estimates
          </h2>
          <div className="med-spec-grid">
            {treatments.map((treatment) => {
              const wait = hospital
                ? cms.medical.waitingPeriods.find(
                    (w) =>
                      w.hospitalId === hospital.id &&
                      w.treatmentId === treatment.id &&
                      w.published
                  )
                : null;
              return (
                <article key={treatment.id} className="med-card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <h3 style={{ fontSize: '1.05rem' }}>{treatment.name}</h3>
                  <p style={{ fontSize: '0.86rem', color: '#43556b' }}>{treatment.shortInfo}</p>
                  {wait && (
                    <div className="med-wait-box">
                      <div className="med-wait-box__label">Agency Waiting Estimate</div>
                      <div className="med-wait-box__value">{wait.estimatedWait}</div>
                    </div>
                  )}
                  <Link
                    to={`/medical/treatments/${treatment.slug}`}
                    className="med-spec-card__link"
                  >
                    Treatment Details <ArrowRight size={14} />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </MedicalLayout>
  );
}
