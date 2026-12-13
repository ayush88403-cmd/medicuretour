import { useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import DynamicIcon from '@/components/common/DynamicIcon';
import './ServiceDetailsSection.scss';

export default function ServiceDetailsSection({ servicePillars, destinations, onOpenInquiry }) {
  const [activeTrackId, setActiveTrackId] = useState(servicePillars[0]?.id);
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.12 });

  const activeTrack =
    servicePillars.find((pillar) => pillar.id === activeTrackId) || servicePillars[0];

  return (
    <section
      ref={ref}
      className={`service-details ${inView ? 'service-details--visible' : ''}`}
      aria-labelledby="details-heading"
    >
      <div className="container">
        <div className="service-details__intro">
          <span className="service-details__eyebrow">TAILORED ASSISTANCE</span>
          <h2 id="details-heading" className="service-details__heading">
            Everything Arranged Around Your Needs
          </h2>
          <p className="service-details__sub">
            Select a support track to review every included coordination service across India.
          </p>

          <div className="service-details__tabs" role="tablist" aria-label="Service tracks">
            {servicePillars.map((pillar) => {
              const isSelected = pillar.id === activeTrack?.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`service-details__tab ${
                    isSelected ? 'service-details__tab--active' : ''
                  }`}
                  onClick={() => setActiveTrackId(pillar.id)}
                >
                  <DynamicIcon name={pillar.icon} size={17} strokeWidth={1.7} />
                  <span>{pillar.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {activeTrack && (
          <div className="service-details__grid" role="tabpanel">
            {activeTrack.includedServices.map((service) => (
              <div key={service.id} className="service-details__card">
                <div className="service-details__card-icon">
                  <DynamicIcon name={service.icon} size={20} strokeWidth={1.7} />
                </div>
                <div className="service-details__card-body">
                  <h3 className="service-details__card-title">{service.title}</h3>
                  <p className="service-details__card-desc">{service.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="service-details__destinations">
          <div className="service-details__dest-header">
            <div>
              <span className="service-details__eyebrow">KEY HUBS</span>
              <h3 className="service-details__dest-heading">
                Premier Medical &amp; Travel Destinations
              </h3>
            </div>
            <button
              type="button"
              className="service-details__inquire-btn"
              onClick={() => onOpenInquiry?.(activeTrack?.title)}
            >
              <span>Plan With Our Desk</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="service-details__dest-grid">
            {destinations.map((dest) => (
              <article key={dest.id} className="service-details__dest-card">
                <div className="service-details__dest-top">
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>{dest.highlight}</span>
                </div>
                <h4>{dest.city}</h4>
                <p>{dest.description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
