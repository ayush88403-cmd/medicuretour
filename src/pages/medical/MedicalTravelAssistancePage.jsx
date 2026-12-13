import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/components/medical/MedicalLayout';
import DynamicIcon from '@/components/common/DynamicIcon';

export default function MedicalTravelAssistancePage() {
  const { cms } = useCms();
  const { medicalTravelHighlights, travelSupportBanner } = cms.medical.pageConfig;

  return (
    <MedicalLayout>
      <Helmet>
        <title>Medical Travel Assistance | {cms.brand.name}</title>
      </Helmet>

      <section className="med-section med-section--soft">
        <div className="container">
          <span className="med-eyebrow">{travelSupportBanner.eyebrow}</span>
          <h1 className="med-title">{travelSupportBanner.title}</h1>
          <p className="med-subtitle">{travelSupportBanner.description}</p>

          <div className="med-travel-strip" style={{ marginTop: 30 }}>
            {medicalTravelHighlights.map((item) => (
              <div key={item.id} className="med-card" style={{ padding: 22 }}>
                <div className="med-travel-strip__icon">
                  <DynamicIcon name={item.icon} size={20} />
                </div>
                <h2 style={{ fontSize: '1.05rem', margin: '12px 0 6px' }}>{item.title}</h2>
                <p style={{ fontSize: '0.86rem', color: '#43556b' }}>{item.description}</p>
              </div>
            ))}
          </div>

          <div
            className="med-card"
            style={{
              marginTop: 28,
              padding: 20,
              background: '#e6f5f3',
              borderColor: '#bde5e0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, maxWidth: '68ch' }}>
              <Info size={18} color="#1b8a82" style={{ flexShrink: 0, marginTop: 2 }} />
              <p style={{ fontSize: '0.88rem', color: '#132238' }}>
                <strong>Recovery-First Sightseeing Policy:</strong> Optional city exploration or
                companion tours are scheduled around hospital recovery milestones and only
                recommended when medically appropriate.
              </p>
            </div>
            <Link to="/medical/enquiry" className="med-btn med-btn--teal">
              <span>Plan Medical + Travel</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </MedicalLayout>
  );
}
