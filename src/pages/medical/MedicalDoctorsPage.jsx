import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/components/medical/MedicalLayout';
import SmartImage from '@/components/common/SmartImage';

export default function MedicalDoctorsPage() {
  const { cms, resolveMedia } = useCms();
  const [search, setSearch] = useState('');
  const [specialityFilter, setSpecialityFilter] = useState('all');
  const [hospitalFilter, setHospitalFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');

  const locations = useMemo(
    () => Array.from(new Set(cms.medical.doctors.map((d) => d.location))),
    [cms.medical.doctors]
  );

  const doctors = cms.medical.doctors.filter((doc) => {
    if (!doc.published) return false;
    if (specialityFilter !== 'all' && doc.specialityId !== specialityFilter) return false;
    if (hospitalFilter !== 'all' && doc.hospitalId !== hospitalFilter) return false;
    if (locationFilter !== 'all' && doc.location !== locationFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      doc.name.toLowerCase().includes(q) ||
      doc.bio.toLowerCase().includes(q) ||
      doc.location.toLowerCase().includes(q)
    );
  });

  return (
    <MedicalLayout>
      <Helmet>
        <title>Doctor Directory | {cms.brand.name}</title>
      </Helmet>

      <section className="med-section">
        <div className="container">
          <span className="med-eyebrow">DOCTOR DIRECTORY</span>
          <h1 className="med-title">Specialists &amp; Consultants</h1>
          <p className="med-subtitle">
            Search by consultant name or filter by speciality, affiliated hospital, and city.
            Sample records below will be populated with verified physician profiles through the
            Admin CMS.
          </p>

          <div className="med-filter-bar" style={{ marginTop: 24 }}>
            <input
              type="search"
              placeholder="Search doctor or speciality keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              value={specialityFilter}
              onChange={(e) => setSpecialityFilter(e.target.value)}
              aria-label="Filter by speciality"
            >
              <option value="all">All Specialities</option>
              {cms.medical.specialities.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={hospitalFilter}
              onChange={(e) => setHospitalFilter(e.target.value)}
              aria-label="Filter by hospital"
            >
              <option value="all">All Hospitals</option>
              {cms.medical.hospitals.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              aria-label="Filter by location"
            >
              <option value="all">All Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div className="med-hosp-grid">
            {doctors.map((doctor) => {
              const media = resolveMedia(doctor.mediaId);
              const speciality = cms.medical.specialities.find(
                (s) => s.id === doctor.specialityId
              );
              const hospital = cms.medical.hospitals.find(
                (h) => h.id === doctor.hospitalId
              );

              return (
                <article key={doctor.id} className="med-card med-hosp-card">
                  <div className="med-hosp-card__media" style={{ height: 220 }}>
                    <SmartImage
                      src={media.url}
                      fallbackSrc={media.fallbackUrl}
                      alt={media.alt}
                      isPlaceholder={media.isPlaceholder}
                      placeholderBadge={media.isPlaceholder ? 'Illustrative Placeholder' : ''}
                    />
                  </div>
                  <div className="med-hosp-card__body">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {speciality && <span className="med-badge">{speciality.name}</span>}
                      {doctor.isSampleData && (
                        <span className="med-badge med-badge--sample">Sample Record</span>
                      )}
                    </div>
                    <h3>{doctor.name}</h3>
                    <p className="med-hosp-card__loc">
                      {hospital ? hospital.name : doctor.location}
                    </p>
                    <p className="med-hosp-card__overview">{doctor.qualifications}</p>

                    <div className="med-hosp-card__actions">
                      <Link
                        to={`/medical/doctors/${doctor.slug}`}
                        className="med-btn med-btn--outline"
                      >
                        View Profile
                      </Link>
                      <Link
                        to={`/medical/enquiry?doctorId=${doctor.id}&hospitalId=${doctor.hospitalId}&specialityId=${doctor.specialityId}`}
                        className="med-btn med-btn--primary"
                      >
                        Enquire <ArrowRight size={14} />
                      </Link>
                    </div>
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
