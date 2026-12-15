import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ShieldCheck } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/layouts/MedicalLayout';
import { TreatmentIllustration } from '@/components/medical/MedicalIllustrations';
import './MedicalCatalogPages.scss';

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
        <meta
          name="description"
          content="Explore indicative treatment pathways, recovery stays, and specialist team facilitation across NABH-accredited hospitals in India."
        />
      </Helmet>

      <section className="med-page-hero">
        <div className="container med-page-hero__row">
          <div className="med-page-hero__copy">
            <span className="med-eyebrow">TREATMENTS &amp; CARE PATHWAYS</span>
            <h1 className="med-title">Medical Treatments &amp; Care Pathways</h1>
            <p className="med-subtitle">
              Explore indicative treatment pathways, expected stay considerations, and travel
              facilitation for suitable NABH-accredited hospital care (subject to verified
              accreditation and arrangements).
            </p>
          </div>
          <Link to="/medical/enquiry?mode=guided" className="med-btn med-btn--primary">
            <span>Start Basic Enquiry</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="med-section">
        <div className="container">
          <div className="med-filter-bar">
            <input
              type="search"
              placeholder="Search treatments (e.g. Knee, Bypass, Spine, Oncology)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search medical treatments"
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

          {treatments.length === 0 ? (
            <div className="med-card" style={{ padding: 28, textAlign: 'center' }}>
              <p className="med-subtitle" style={{ marginInline: 'auto' }}>
                No treatment pathways matched your current filter.
              </p>
            </div>
          ) : (
            <div className="med-grid-3">
              {treatments.map((treatment) => {
                const spec = cms.medical.specialities.find(
                  (s) => s.id === treatment.specialityId
                );

                return (
                  <article key={treatment.id} className="med-treat-card">
                    <div className="med-treat-card__top">
                      <div className="med-treat-card__art">
                        <TreatmentIllustration slug={treatment.slug} />
                      </div>

                      <div className="med-treat-card__body">
                        {spec && <span className="med-badge">{spec.name}</span>}
                        <h2>{treatment.name}</h2>
                        <p>{treatment.shortInfo}</p>
                      </div>
                    </div>

                    {treatment.typicalHospitalStay && (
                      <div className="med-treat-card__stay">
                        <Clock size={13} color="#0e5a9e" aria-hidden="true" />
                        <span>{treatment.typicalHospitalStay}</span>
                      </div>
                    )}

                    <div className="med-treat-card__actions">
                      <Link
                        to={`/medical/treatments/${treatment.slug}`}
                        className="med-btn med-btn--outline"
                      >
                        Details <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                      <Link
                        to={`/medical/enquiry?treatmentId=${encodeURIComponent(
                          treatment.name
                        )}&specialityId=${encodeURIComponent(spec ? spec.name : '')}`}
                        className="med-btn med-btn--primary"
                      >
                        Enquire
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="med-facilitator-note">
            <p>
              <ShieldCheck size={16} color="#1b8a82" style={{ display: 'inline', marginRight: 7, verticalAlign: 'text-bottom' }} />
              <strong>48-Hour Assessment Target:</strong> MedicureTour does not diagnose conditions
              or guarantee outcomes. Submit a basic enquiry first; medical reports are shared
              separately via a secure channel for specialist doctor assessment (targeting a quote
              within 48 hours, subject to required records and specialist availability).
            </p>
            <Link to="/medical/specialities" className="med-btn med-btn--outline">
              Explore Specialities
            </Link>
          </div>
        </div>
      </section>
    </MedicalLayout>
  );
}
