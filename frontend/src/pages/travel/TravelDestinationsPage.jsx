import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import TravelLayout from '@/layouts/TravelLayout';
import SmartImage from '@/components/common/SmartImage';

export default function TravelDestinationsPage() {
  const { cms, resolveMedia } = useCms();

  return (
    <TravelLayout>
      <Helmet>
        <title>Indian Destinations | {cms.brand.name}</title>
        <meta
          name="description"
          content="Explore Indian travel destinations supported by MedicureTour: New Delhi, Agra, Jaipur, Udaipur, Kerala Backwaters, and Mumbai."
        />
      </Helmet>

      <section className="trv-section">
        <div className="container">
          <span className="trv-eyebrow">EXPLORE INDIA</span>
          <h1 className="trv-title">Curated Travel Destinations</h1>
          <p className="trv-subtitle">
            Select a region to explore local sightseeing, transfer options, and recommended stays.
          </p>

          <div className="trv-dest-grid" style={{ marginTop: 30 }}>
            {cms.travel.destinations.filter((d) => d.published).map((dest) => {
              const media = resolveMedia(dest.mediaId);
              return (
                <article key={dest.id} className="trv-dest-card">
                  <div className="trv-dest-card__img">
                    <SmartImage src={media.url} fallbackSrc={media.fallbackUrl} alt={media.alt} />
                  </div>
                  <div className="trv-dest-card__body">
                    <span className="trv-dest-card__region">
                      <MapPin size={13} /> {dest.region}
                    </span>
                    <h2>{dest.city}</h2>
                    <p>{dest.description}</p>
                    <Link
                      to={`/travel/destinations/${dest.slug}`}
                      className="trv-dest-card__link"
                    >
                      Destination Guide <ArrowRight size={14} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </TravelLayout>
  );
}
