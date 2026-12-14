import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import DynamicIcon from '@/components/common/DynamicIcon';
import SmartImage from '@/components/common/SmartImage';
import './ServicePillarCard.scss';

export default function ServicePillarCard({ pillar, index = 0 }) {
  const isGoldCta = pillar.ctaVariant === 'gold';

  return (
    <motion.article
      className="pillar-card"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, delay: 0.15 + index * 0.12, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -5 }}
    >
      <div className="pillar-card__media" aria-hidden="true">
        <SmartImage
          src={pillar.image.url}
          fallbackSrc={pillar.image.fallbackUrl}
          alt={pillar.image.alt}
          className="pillar-card__bg"
        />
        <div className="pillar-card__overlay" />
      </div>

      <div className="pillar-card__content">
        <div className="pillar-card__icon-wrap">
          <DynamicIcon name={pillar.icon} size={42} strokeWidth={1.6} />
        </div>

        <h2 className="pillar-card__title">{pillar.title}</h2>
        <p className="pillar-card__desc">{pillar.shortDescription}</p>

        <ul className="pillar-card__features" aria-label={`${pillar.title} inclusions`}>
          {pillar.includedServices.map((item) => (
            <li key={item.id} className="pillar-card__feature-pill">
              <DynamicIcon name={item.icon} size={12} strokeWidth={1.8} />
              <span>{item.title}</span>
            </li>
          ))}
        </ul>

        <Link
          to={`/services/${pillar.slug}`}
          className={`pillar-card__cta ${
            isGoldCta ? 'pillar-card__cta--gold' : 'pillar-card__cta--outline'
          }`}
        >
          <span>{pillar.ctaLabel}</span>
          <ArrowRight size={16} strokeWidth={1.9} aria-hidden="true" />
        </Link>
      </div>
    </motion.article>
  );
}
