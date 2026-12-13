import { Link } from 'react-router-dom';
import BrandLogo from '@/components/common/BrandLogo';
import './Footer.scss';

export default function Footer({ brand, servicePillars, onOpenInquiry }) {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div className="site-footer__brand">
          <BrandLogo name={brand.name} tagline={brand.tagline} />
          <p className="site-footer__summary">
            Dedicated international patient coordination and curated travel logistics across
            India&apos;s premier medical and cultural destinations.
          </p>
        </div>

        <div className="site-footer__col">
          <h3 className="site-footer__heading">Service Tracks</h3>
          <ul className="site-footer__links">
            {servicePillars.map((pillar) => (
              <li key={pillar.id}>
                <Link to={`/services/${pillar.slug}`}>{pillar.title}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="site-footer__col">
          <h3 className="site-footer__heading">Explore</h3>
          <ul className="site-footer__links">
            <li>
              <Link to="/about">About Us</Link>
            </li>
            <li>
              <Link to="/destinations">Destinations</Link>
            </li>
            <li>
              <Link to="/packages">Packages</Link>
            </li>
            <li>
              <Link to="/contact">Contact</Link>
            </li>
          </ul>
        </div>

        <div className="site-footer__col">
          <h3 className="site-footer__heading">International Desk</h3>
          <ul className="site-footer__meta">
            <li>{brand.headquarters}</li>
            <li>
              <a href={`mailto:${brand.email}`}>{brand.email}</a>
            </li>
            <li>
              <a href={`tel:${brand.phone.replace(/\s+/g, '')}`}>{brand.phone}</a>
            </li>
          </ul>
          <button
            type="button"
            className="site-footer__btn"
            onClick={() => onOpenInquiry?.()}
          >
            Request Assistance
          </button>
        </div>
      </div>

      <div className="container site-footer__bottom">
        <p>&copy; {year} {brand.name}. All rights reserved.</p>
        <p className="site-footer__cms-note">
          Structured for dynamic CMS &amp; Admin Portal integration.
        </p>
      </div>
    </footer>
  );
}
