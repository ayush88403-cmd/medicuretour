import { Fragment } from 'react';
import { motion } from 'framer-motion';
import DynamicIcon from '@/components/common/DynamicIcon';
import SmartImage from '@/components/common/SmartImage';
import ServicePillarCard from '@/components/home/ServicePillarCard';
import './HeroSection.scss';

export default function HeroSection({ hero, servicePillars }) {
  return (
    <section className="hero-section" aria-labelledby="hero-heading">
      <div className="hero-section__backdrop" aria-hidden="true">
        <SmartImage
          src={hero.backgroundImage.url}
          fallbackSrc={hero.backgroundImage.fallbackUrl}
          alt={hero.backgroundImage.alt}
          className="hero-section__bg-image"
        />
        <div className="hero-section__scrim" />
      </div>

      <div className="container hero-section__container">
        <motion.div
          className="hero-section__header"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="hero-section__eyebrow">
            <span className="hero-section__rule" aria-hidden="true" />
            <span>{hero.eyebrow}</span>
            <span className="hero-section__rule" aria-hidden="true" />
          </div>

          <h1 id="hero-heading" className="hero-section__title">
            <span className="hero-section__title-primary">{hero.headlinePrimary}</span>
            <span className="hero-section__title-accent">{hero.headlineAccent}</span>
          </h1>

          <p className="hero-section__subtitle">{hero.subtitle}</p>
        </motion.div>

        <div className="hero-section__panels">
          {servicePillars.map((pillar, index) => (
            <ServicePillarCard key={pillar.id} pillar={pillar} index={index} />
          ))}
        </div>

        <motion.div
          className="hero-section__trust"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.35 }}
        >
          <div className="hero-section__trust-label">
            <span className="hero-section__trust-line" aria-hidden="true" />
            <span>{hero.trustLabel}</span>
            <span className="hero-section__trust-line" aria-hidden="true" />
          </div>

          <div className="hero-section__trust-items">
            {hero.trustBadges.map((badge, idx) => (
              <Fragment key={badge.id}>
                {idx > 0 && <span className="hero-section__trust-divider" aria-hidden="true" />}
                <div className="hero-section__trust-item">
                  <DynamicIcon name={badge.icon} size={17} strokeWidth={1.65} />
                  <span>{badge.label}</span>
                </div>
              </Fragment>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
