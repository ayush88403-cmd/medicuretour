import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import TravelLayout from '@/layouts/TravelLayout';
import SmartImage from '@/components/common/SmartImage';

export default function TravelDestinationDetailPage() {
  const { slug } = useParams();
  const { cms, resolveMedia } = useCms();

  const destination =
    cms.travel.destinations.find((d) => d.slug === slug) || cms.travel.destinations[0];
  const media = resolveMedia(destination.mediaId);

  return (
    <TravelLayout>
      <Helmet>
        <title>
          {destination.city} | {cms.brand.name}
        </title>
        <meta name="description" content={destination.description} />
      </Helmet>

      <section className="trv-section trv-section--warm">
        <div className="container">
          <Link
            to="/travel/destinations"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 16, fontSize: '0.86rem', color: '#b85d3b', fontWeight: 600 }}
          >
            <ArrowLeft size={15} /> All Destinations
          </Link>

          <div className="trv-hero__grid">
            <div>
              <span className="trv-eyebrow">
                <MapPin size={13} style={{ display: 'inline', marginRight: 4 }} />
                {destination.region} · Best Season: {destination.bestSeason}
              </span>
              <h1 className="trv-title">{destination.city}</h1>
              <p className="trv-subtitle">{destination.description}</p>

              <ul style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(destination.experiences || []).map((exp) => (
                  <li key={exp} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.92rem' }}>
                    <CheckCircle2 size={16} color="#b85d3b" />
                    <span>{exp}</span>
                  </li>
                ))}
              </ul>

              <div style={{ marginTop: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link
                  to="/services/travel-logistics#travel-enquiry"
                  className="trv-btn trv-btn--primary"
                >
                  <span>Plan Trip to {destination.city}</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            <div className="trv-hero__media">
              <SmartImage src={media.url} fallbackSrc={media.fallbackUrl} alt={media.alt} />
            </div>
          </div>
        </div>
      </section>
    </TravelLayout>
  );
}
