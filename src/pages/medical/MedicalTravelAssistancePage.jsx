import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import MedicalLayout from '@/components/medical/MedicalLayout';
import DynamicIcon from '@/components/common/DynamicIcon';
import SmartImage from '@/components/common/SmartImage';

export default function MedicalTravelAssistancePage() {
  const { cms, resolveMedia } = useCms();
  const { medicalTravelHighlights, landing } = cms.medical.pageConfig;
  const travelSupportBanner = landing?.travelSupportBanner || {
    eyebrow: 'CONNECTED TRAVEL & RECOVERY SUPPORT',
    title: 'Travel Arrangements Built Around Your Clinical Schedule',
    description:
      'Hospital-adjacent stays, airport transfers, local commutes, recovery support, and physician-approved leisure after recovery.',
  };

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

          <div className="med-photo-grid-4" style={{ marginTop: 30 }}>
            {medicalTravelHighlights.map((item) => {
              const media = resolveMedia(item.mediaId);
              return (
                <article key={item.id} className="med-card med-photo-card">
                  <div className="med-photo-card__img">
                    <SmartImage
                      src={media.url}
                      fallbackSrc={media.fallbackUrl}
                      alt={media.alt}
                      loading="lazy"
                    />
                    <span className="med-photo-card__badge">
                      <DynamicIcon name={item.icon} size={16} />
                    </span>
                  </div>
                  <div className="med-photo-card__body">
                    <h2 style={{ fontSize: '1.04rem' }}>{item.title}</h2>
                    <p>{item.description}</p>
                  </div>
                </article>
              );
            })}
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
