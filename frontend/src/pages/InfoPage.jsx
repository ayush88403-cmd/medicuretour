import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useHomepageContent } from '@/hooks/useHomepageContent';
import './InfoPage.scss';

const PAGE_COPY = {
  about: {
    eyebrow: 'ABOUT MEDICURETOUR',
    title: 'Independent Medical Tourism Facilitation & India Travel Care',
    body: 'MedicureTour is a medical tourism facilitation agency—not a hospital or healthcare provider. We facilitate access to suitable NABH-accredited Indian hospitals (subject to verified accreditation and actual arrangements), arrange specialist team review of privately shared records targeting 48-hour quotations, and organize end-to-end travel logistics across India.',
  },
  destinations: {
    eyebrow: 'DESTINATIONS IN INDIA',
    title: 'Accredited Medical Hubs & Iconic Cultural Cities',
    body: 'From quaternary healthcare corridors in New Delhi, Mumbai, Chennai, and Bengaluru to serene heritage retreats in Jaipur and Udaipur, our coordinators manage every intercity connection.',
  },
  packages: {
    eyebrow: 'CURATED PACKAGES',
    title: 'Modular Travel & Medical Assistance Plans',
    body: 'Every itinerary is tailored—choose standalone travel logistics or combine hospital coordination, specialist consultations, recovery stays, and physician-approved sightseeing.',
  },
  contact: {
    eyebrow: 'INTERNATIONAL CONCIERGE',
    title: 'Connect With Our Coordination Desk',
    body: 'Reach our multilingual coordination team for medical enquiry assistance, cost estimates, airport transfer planning, or bespoke travel itineraries across India.',
  },
};

export default function InfoPage({ pageKey, onOpenInquiry }) {
  const { data: cms } = useHomepageContent();
  const content = PAGE_COPY[pageKey] || PAGE_COPY.about;

  return (
    <section className="info-page">
      <Helmet>
        <title>
          {content.title} | {cms.brand.name}
        </title>
        <meta name="description" content={content.body.slice(0, 155)} />
      </Helmet>

      <div className="container info-page__inner">
        <span className="info-page__eyebrow">{content.eyebrow}</span>
        <h1 className="info-page__title">{content.title}</h1>
        <p className="info-page__body">{content.body}</p>

        {pageKey === 'destinations' && (
          <div className="info-page__grid">
            {cms.destinations.map((dest) => (
              <article key={dest.id} id={dest.id} className="info-page__card">
                <span>{dest.highlight}</span>
                <h2>{dest.city}</h2>
                <p>{dest.description}</p>
              </article>
            ))}
          </div>
        )}

        <div className="info-page__actions">
          <button
            type="button"
            className="info-page__btn-gold"
            onClick={() => onOpenInquiry?.()}
          >
            <span>Start an Enquiry</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
          <Link to="/" className="info-page__btn-outline">
            Return to Homepage
          </Link>
        </div>
      </div>
    </section>
  );
}
