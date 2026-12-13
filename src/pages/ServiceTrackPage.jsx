import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useHomepageContent, useServiceTrack } from '@/hooks/useHomepageContent';
import DynamicIcon from '@/components/common/DynamicIcon';
import SmartImage from '@/components/common/SmartImage';
import './ServiceTrackPage.scss';

export default function ServiceTrackPage({ slug, onOpenInquiry }) {
  const { data: cms } = useHomepageContent();
  const { data: track } = useServiceTrack(slug);

  const otherTrack = cms.servicePillars.find((item) => item.slug !== track.slug);

  return (
    <section className="track-page">
      <Helmet>
        <title>
          {track.title} | {cms.brand.name}
        </title>
        <meta name="description" content={track.shortDescription} />
      </Helmet>

      <div className="track-page__hero">
        <SmartImage
          src={track.image.url}
          fallbackSrc={track.image.fallbackUrl}
          alt={track.image.alt}
          className="track-page__hero-img"
        />
        <div className="track-page__hero-scrim" />

        <div className="container track-page__hero-content">
          <Link to="/" className="track-page__back">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Home</span>
          </Link>

          <div className="track-page__badge">
            <DynamicIcon name={track.icon} size={20} />
            <span>{cms.brand.name} Service Track</span>
          </div>

          <h1 className="track-page__title">{track.title}</h1>
          <p className="track-page__subtitle">{track.shortDescription}</p>

          <div className="track-page__hero-actions">
            <button
              type="button"
              className="track-page__cta-primary"
              onClick={() => onOpenInquiry?.(track.title)}
            >
              <span>Request {track.title}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>

            {otherTrack && (
              <Link to={`/services/${otherTrack.slug}`} className="track-page__cta-secondary">
                <span>Switch to {otherTrack.title}</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="container track-page__body">
        <div className="track-page__section-head">
          <span>INCLUDED COORDINATION</span>
          <h2>What Is Covered Under {track.title}</h2>
        </div>

        <div className="track-page__grid">
          {track.includedServices.map((service) => (
            <article key={service.id} className="track-page__card">
              <div className="track-page__card-icon">
                <DynamicIcon name={service.icon} size={22} />
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
