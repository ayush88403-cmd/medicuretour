import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Info, MapPin } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/components/medical/MedicalLayout';
import SmartImage from '@/components/common/SmartImage';

export default function MedicalHospitalDetailPage() {
  const { slug } = useParams();
  const { cms, resolveMedia } = useCms();

  const hospital =
    cms.medical.hospitals.find((h) => h.slug === slug) || cms.medical.hospitals[0];

  const gallery = (hospital.galleryMediaIds || [hospital.mediaId]).map((id) => resolveMedia(id));
  const specialities = cms.medical.specialities.filter((s) =>
    hospital.specialityIds.includes(s.id)
  );
  const treatments = cms.medical.treatments.filter((t) =>
    hospital.treatmentIds.includes(t.id)
  );
  const doctors = cms.medical.doctors.filter(
    (d) => d.hospitalId === hospital.id && d.published
  );

  return (
    <MedicalLayout>
      <Helmet>
        <title>
          {hospital.name} | {cms.brand.name}
        </title>
      </Helmet>

      <section className="med-section med-section--soft">
        <div className="container">
          <Link
            to="/medical/hospitals"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 16, fontSize: '0.86rem', color: '#0e5a9e', fontWeight: 600 }}
          >
            <ArrowLeft size={15} /> Back to Hospital Directory
          </Link>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 28, alignItems: 'start' }}>
            <div>
              {hospital.isSampleData && (
                <span className="med-badge med-badge--sample" style={{ marginBottom: 10 }}>
                  {hospital.verificationLabel}
                </span>
              )}
              <h1 className="med-title">{hospital.name}</h1>
              <p style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, color: '#0e5a9e', fontWeight: 600 }}>
                <MapPin size={16} /> {hospital.location}
              </p>
              <p className="med-subtitle">{hospital.overview}</p>

              <div style={{ marginTop: 18, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {specialities.map((s) => (
                  <Link
                    key={s.id}
                    to={`/medical/specialities/${s.slug}`}
                    className="med-badge"
                  >
                    {s.name}
                  </Link>
                ))}
              </div>

              <div style={{ marginTop: 24, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <Link
                  to={`/medical/enquiry?hospitalId=${hospital.id}`}
                  className="med-btn med-btn--primary"
                >
                  <span>Enquire With This Hospital</span>
                  <ArrowRight size={15} />
                </Link>
                <Link to="/medical/travel-assistance" className="med-btn med-btn--outline">
                  Near-Hospital Stays &amp; Transfers
                </Link>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {gallery.map((media, idx) => (
                <div
                  key={`${media.id}-${idx}`}
                  style={{
                    borderRadius: 14,
                    overflow: 'hidden',
                    border: '1px solid #dce5ef',
                    height: idx === 0 ? 220 : 180,
                    gridColumn: idx === 0 ? 'span 2' : 'span 1',
                  }}
                >
                  <SmartImage
                    src={media.url}
                    fallbackSrc={media.fallbackUrl}
                    alt={media.alt}
                    isPlaceholder={media.isPlaceholder}
                    placeholderBadge={media.isPlaceholder ? 'Illustrative Facility Visual' : ''}
                    className="med-detail-img"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="med-section">
        <div className="container">
          <h2 className="med-title" style={{ fontSize: '1.6rem', marginBottom: 16 }}>
            Hospital Facilities &amp; Patient Services
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            {hospital.facilities.map((fac) => (
              <div
                key={fac}
                className="med-card"
                style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 10 }}
              >
                <CheckCircle2 size={18} color="#1b8a82" />
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{fac}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="med-section med-section--soft">
        <div className="container">
          <span className="med-eyebrow">TREATMENTS &amp; ESTIMATED WAITING PERIODS</span>
          <h2 className="med-title" style={{ fontSize: '1.65rem', marginBottom: 10 }}>
            Available Treatments &amp; Agency-Published Waiting Estimates
          </h2>
          <p className="med-subtitle" style={{ marginBottom: 24 }}>
            <Info size={14} style={{ display: 'inline', marginRight: 6 }} />
            Waiting estimates below apply specifically to this hospital. They are agency estimates
            and not guaranteed appointment dates; actual slots are confirmed during coordination.
          </p>

          <div className="med-spec-grid">
            {treatments.map((treatment) => {
              const wait = cms.medical.waitingPeriods.find(
                (w) => w.hospitalId === hospital.id && w.treatmentId === treatment.id && w.published
              );

              return (
                <article key={treatment.id} className="med-card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <h3 style={{ fontSize: '1.06rem' }}>{treatment.name}</h3>
                  <p style={{ fontSize: '0.86rem', color: '#43556b' }}>{treatment.shortInfo}</p>

                  {wait && (
                    <div className="med-wait-box">
                      <div className="med-wait-box__label">
                        <Clock size={12} style={{ display: 'inline', marginRight: 4 }} />
                        Estimated Waiting Period
                      </div>
                      <div className="med-wait-box__value">{wait.estimatedWait}</div>
                      <div className="med-wait-box__note">{wait.notes}</div>
                    </div>
                  )}

                  <div style={{ marginTop: 'auto', paddingTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Link
                      to={`/medical/treatments/${treatment.slug}`}
                      className="med-btn med-btn--outline"
                    >
                      Treatment Info
                    </Link>
                    <Link
                      to={`/medical/enquiry?hospitalId=${hospital.id}&treatmentId=${treatment.id}&specialityId=${treatment.specialityId}`}
                      className="med-btn med-btn--primary"
                    >
                      Enquire <ArrowRight size={14} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="med-section">
        <div className="container">
          <h2 className="med-title" style={{ fontSize: '1.65rem', marginBottom: 18 }}>
            Associated Specialists
          </h2>
          <div className="med-spec-grid">
            {doctors.map((doctor) => {
              const docMedia = resolveMedia(doctor.mediaId);
              return (
                <article key={doctor.id} className="med-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ height: 180, borderRadius: 10, overflow: 'hidden', background: '#edf3f8' }}>
                    <SmartImage
                      src={docMedia.url}
                      fallbackSrc={docMedia.fallbackUrl}
                      alt={docMedia.alt}
                      isPlaceholder={docMedia.isPlaceholder}
                      placeholderBadge={docMedia.isPlaceholder ? 'Illustrative Placeholder' : ''}
                    />
                  </div>
                  <span className="med-badge med-badge--sample">Sample Specialist Record</span>
                  <h3 style={{ fontSize: '1.05rem' }}>{doctor.name}</h3>
                  <p style={{ fontSize: '0.84rem', color: '#43556b' }}>{doctor.qualifications}</p>
                  <div style={{ marginTop: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Link to={`/medical/doctors/${doctor.slug}`} className="med-btn med-btn--outline">
                      Doctor Profile
                    </Link>
                    <Link
                      to={`/medical/enquiry?hospitalId=${hospital.id}&doctorId=${doctor.id}&specialityId=${doctor.specialityId}`}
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
    </MedicalLayout>
  );
}
