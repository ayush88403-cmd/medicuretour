import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/components/medical/MedicalLayout';
import DynamicIcon from '@/components/common/DynamicIcon';

export default function MedicalSpecialitiesPage() {
  const { cms } = useCms();
  const [search, setSearch] = useState('');

  const specialities = cms.medical.specialities.filter((spec) => {
    if (!spec.published) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      spec.name.toLowerCase().includes(q) ||
      spec.bodyArea.toLowerCase().includes(q) ||
      spec.summary.toLowerCase().includes(q)
    );
  });

  return (
    <MedicalLayout>
      <Helmet>
        <title>Medical Specialities | {cms.brand.name}</title>
      </Helmet>

      <section className="med-section">
        <div className="container">
          <span className="med-eyebrow">SPECIALITY DIRECTORY</span>
          <h1 className="med-title">Medical Specialities in India</h1>
          <p className="med-subtitle">
            Browse clinical specialities to explore associated treatments, partner hospitals,
            consultants, and agency-published waiting estimates.
          </p>

          <div className="med-filter-bar" style={{ marginTop: 26 }}>
            <input
              type="search"
              placeholder="Search specialities or body area (e.g. Cardiology, Knee, Spine)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search medical specialities"
            />
            <Link to="/medical/enquiry?mode=guided" className="med-btn med-btn--teal">
              Unsure? Ask Our Coordinator
            </Link>
          </div>

          {specialities.length === 0 ? (
            <p className="med-subtitle">No specialities matched &ldquo;{search}&rdquo;.</p>
          ) : (
            <div className="med-spec-grid">
              {specialities.map((spec) => {
                const treatmentCount = cms.medical.treatments.filter(
                  (t) => t.specialityId === spec.id && t.published
                ).length;
                const hospitalCount = cms.medical.hospitals.filter(
                  (h) => h.specialityIds.includes(spec.id) && h.published
                ).length;

                return (
                  <Link
                    key={spec.id}
                    to={`/medical/specialities/${spec.slug}`}
                    className="med-card med-spec-card"
                  >
                    <div className="med-spec-card__icon">
                      <DynamicIcon name={spec.icon} size={22} />
                    </div>
                    <span className="med-spec-card__area">{spec.bodyArea}</span>
                    <h3>{spec.name}</h3>
                    <p>{spec.description}</p>
                    <span className="med-spec-card__link">
                      {treatmentCount} treatments · {hospitalCount} hospitals <ArrowRight size={14} />
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </MedicalLayout>
  );
}
