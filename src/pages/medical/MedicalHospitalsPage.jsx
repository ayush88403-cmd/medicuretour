import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2 } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/components/medical/MedicalLayout';
import SmartImage from '@/components/common/SmartImage';

export default function MedicalHospitalsPage() {
  const { cms, resolveMedia } = useCms();
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [specialityFilter, setSpecialityFilter] = useState('all');

  const locations = useMemo(
    () => Array.from(new Set(cms.medical.hospitals.map((h) => h.city))),
    [cms.medical.hospitals]
  );

  const filteredHospitals = cms.medical.hospitals.filter((h) => {
    if (!h.published) return false;
    if (locationFilter !== 'all' && h.city !== locationFilter) return false;
    if (specialityFilter !== 'all' && !h.specialityIds.includes(specialityFilter)) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      h.name.toLowerCase().includes(q) ||
      h.location.toLowerCase().includes(q) ||
      h.overview.toLowerCase().includes(q)
    );
  });

  return (
    <MedicalLayout>
      <Helmet>
        <title>Hospital Directory | {cms.brand.name}</title>
      </Helmet>

      <section className="med-section">
        <div className="container">
          <span className="med-eyebrow">HOSPITAL DIRECTORY</span>
          <h1 className="med-title">Explore Hospitals Across India</h1>
          <p className="med-subtitle">
            Filter hospitals by city and clinical speciality. Open any profile to inspect
            facilities, available treatments, associated doctors, and hospital-specific waiting
            estimates.
          </p>

          <div className="med-filter-bar" style={{ marginTop: 24 }}>
            <input
              type="search"
              placeholder="Search hospital name, city, or facility..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              aria-label="Filter by city"
            >
              <option value="all">All Locations</option>
              {locations.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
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
          </div>

          {filteredHospitals.length === 0 ? (
            <div className="med-card" style={{ padding: 28, textAlign: 'center' }}>
              <Building2 size={28} style={{ margin: '0 auto 10px', color: '#66788e' }} />
              <h3>No hospitals match those filters</h3>
              <p className="med-subtitle" style={{ marginInline: 'auto' }}>
                Try clearing a filter or let our coordinators recommend options via Guided Enquiry.
              </p>
              <div style={{ marginTop: 16 }}>
                <Link to="/medical/enquiry?mode=guided" className="med-btn med-btn--teal">
                  Ask Coordinator for Help
                </Link>
              </div>
            </div>
          ) : (
            <div className="med-hosp-grid">
              {filteredHospitals.map((hospital) => {
                const media = resolveMedia(hospital.mediaId);
                const docCount = cms.medical.doctors.filter(
                  (d) => d.hospitalId === hospital.id && d.published
                ).length;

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
                        <span className="med-badge med-badge--sample">Sample Hospital Record</span>
                      )}
                      <h3>{hospital.name}</h3>
                      <p className="med-hosp-card__loc">
                        {hospital.location} · {docCount} specialist profile(s)
                      </p>
                      <p className="med-hosp-card__overview">{hospital.overview}</p>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                        {hospital.facilities.slice(0, 3).map((fac) => (
                          <span key={fac} className="med-badge">
                            {fac}
                          </span>
                        ))}
                      </div>

                      <div className="med-hosp-card__actions">
                        <Link
                          to={`/medical/hospitals/${hospital.slug}`}
                          className="med-btn med-btn--outline"
                        >
                          View Details
                        </Link>
                        <Link
                          to={`/medical/enquiry?hospitalId=${hospital.id}`}
                          className="med-btn med-btn--primary"
                        >
                          Select &amp; Enquire <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </MedicalLayout>
  );
}
