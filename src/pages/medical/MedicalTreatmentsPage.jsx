import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/components/medical/MedicalLayout';

export default function MedicalTreatmentsPage() {
  const { cms } = useCms();
  const [search, setSearch] = useState('');
  const [specialityFilter, setSpecialityFilter] = useState('all');

  const treatments = cms.medical.treatments.filter((t) => {
    if (!t.published) return false;
    if (specialityFilter !== 'all' && t.specialityId !== specialityFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return t.name.toLowerCase().includes(q) || t.shortInfo.toLowerCase().includes(q);
  });

  return (
    <MedicalLayout>
      <Helmet>
        <title>Treatments Directory | {cms.brand.name}</title>
      </Helmet>

      <section className="med-section">
        <div className="container">
          <span className="med-eyebrow">TREATMENTS &amp; EVALUATIONS</span>
          <h1 className="med-title">Medical Treatments &amp; Care Pathways</h1>
          <p className="med-subtitle">
            Explore treatment overviews, hospital availability, associated doctors, and
            agency-published waiting period estimates per hospital.
          </p>

          <div className="med-filter-bar" style={{ marginTop: 24 }}>
            <input
              type="search"
              placeholder="Search treatments (e.g. Knee, Bypass, Spine, Oncology)..."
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
          </div>

          <div className="med-spec-grid">
            {treatments.map((treatment) => {
              const spec = cms.medical.specialities.find((s) => s.id === treatment.specialityId);
              const waits = cms.medical.waitingPeriods.filter(
                (w) => w.treatmentId === treatment.id && w.published
              );

              return (
                <article key={treatment.id} className="med-card med-spec-card">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {spec && <span className="med-badge">{spec.name}</span>}
                    {treatment.isSampleData && (
                      <span className="med-badge med-badge--sample">Sample Entry</span>
                    )}
                  </div>
                  <h3>{treatment.name}</h3>
                  <p>{treatment.shortInfo}</p>

                  {waits.length > 0 && (
                    <div className="med-wait-box" style={{ marginTop: 6 }}>
                      <div className="med-wait-box__label">
                        <Clock size={12} style={{ display: 'inline', marginRight: 4 }} />
                        Waiting Estimates ({waits.length} hospitals)
                      </div>
                      <div className="med-wait-box__value">{waits[0].estimatedWait}</div>
                    </div>
                  )}

                  <div style={{ marginTop: 'auto', paddingTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Link
                      to={`/medical/treatments/${treatment.slug}`}
                      className="med-btn med-btn--outline"
                    >
                      Compare Hospitals <ArrowRight size={14} />
                    </Link>
                    <Link
                      to={`/medical/enquiry?treatmentId=${treatment.id}&specialityId=${treatment.specialityId}`}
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
