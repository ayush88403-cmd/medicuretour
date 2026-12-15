import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, ShieldCheck } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/layouts/MedicalLayout';
import { SpecialityIllustration } from '@/components/medical/MedicalIllustrations';
import './MedicalCatalogPages.scss';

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
        <meta
          name="description"
          content="Explore medical specialities facilitated by MedicureTour with access to suitable NABH-accredited Indian hospitals subject to verification."
        />
      </Helmet>

      <section className="med-page-hero">
        <div className="container med-page-hero__row">
          <div className="med-page-hero__copy">
            <span className="med-eyebrow">MULTI-SPECIALTY FACILITATION</span>
            <h1 className="med-title">Medical Specialities in India</h1>
            <p className="med-subtitle">
              Browse clinical specialities to explore care pathways and request specialist team
              facilitation across suitable NABH-accredited hospitals (subject to verified
              accreditation and arrangements).
            </p>
          </div>
          <Link to="/medical/enquiry?mode=guided" className="med-btn med-btn--teal">
            <span>Request Specialist Assessment</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="med-section">
        <div className="container">
          <div className="med-filter-bar">
            <input
              type="search"
              placeholder="Search specialities or body area (e.g. Cardiology, Knee, Spine)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search medical specialities"
            />
            <Link to="/medical/treatments" className="med-btn med-btn--outline">
              Browse Treatments
            </Link>
          </div>

          {specialities.length === 0 ? (
            <div className="med-card" style={{ padding: 28, textAlign: 'center' }}>
              <p className="med-subtitle" style={{ marginInline: 'auto' }}>
                No specialities matched &ldquo;{search}&rdquo;.
              </p>
            </div>
          ) : (
            <div className="med-grid-3">
              {specialities.map((spec) => (
                <Link
                  key={spec.id}
                  to={`/medical/specialities/${spec.slug}`}
                  className="med-spec-v2-card"
                  aria-label={`Explore ${spec.name}`}
                >
                  <span className="med-spec-v2-card__plus" aria-hidden="true">
                    <Plus size={14} strokeWidth={2.8} />
                  </span>

                  <div className="med-spec-v2-card__art">
                    <SpecialityIllustration slug={spec.slug} />
                  </div>

                  <div className="med-spec-v2-card__body">
                    <span className="med-spec-v2-card__area">{spec.bodyArea}</span>
                    <h2>{spec.name}</h2>
                    <p>{spec.summary}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="med-facilitator-note">
            <p>
              <ShieldCheck size={16} color="#1b8a82" style={{ display: 'inline', marginRight: 7, verticalAlign: 'text-bottom' }} />
              <strong>Independent Facilitation:</strong> MedicureTour is not a hospital or doctor.
              Once your basic enquiry is submitted, our specialist doctor team reviews separately
              shared records targeting a quotation within 48 hours (subject to required records and
              specialist availability).
            </p>
            <Link to="/medical/process" className="med-btn med-btn--outline">
              How We Work
            </Link>
          </div>
        </div>
      </section>
    </MedicalLayout>
  );
}
