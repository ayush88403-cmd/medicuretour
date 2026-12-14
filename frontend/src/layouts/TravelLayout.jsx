import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import BrandLogo from '@/components/common/BrandLogo';
import './TravelLayout.scss';

const TRAVEL_NAV = [
  { label: 'Travel Overview', to: '/services/travel-logistics', end: true },
  { label: 'Destinations', to: '/travel/destinations' },
  { label: 'Packages', to: '/services/travel-logistics#packages' },
  { label: 'How It Works', to: '/services/travel-logistics#how-it-works' },
  { label: 'FAQs', to: '/services/travel-logistics#faqs' },
];

export default function TravelLayout({ children }) {
  const { cms, catalogLoading, catalogError, refreshCatalog } = useCms();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="theme-travel travel-shell">
      <div className="travel-topbar">
        <div className="container travel-topbar__inner">
          <span>India Private Travel Logistics · Dedicated Transfers, Stays &amp; Sightseeing</span>
          <div className="travel-topbar__links">
            <Link to="/">Main Home</Link>
            <Link to="/services/medical-travel-logistics">Medical + Travel</Link>
          </div>
        </div>
      </div>

      <header className="travel-header">
        <div className="container travel-header__inner">
          <BrandLogo name={cms.brand.name} tagline="India Travel Concierge" variant="dark" />

          <nav className="travel-header__nav" aria-label="Travel Logistics Navigation">
            {TRAVEL_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className="travel-header__link"
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="travel-header__actions">
            <a href="#travel-enquiry" className="travel-header__cta">
              Plan Your Trip
            </a>
            <button
              type="button"
              className="travel-header__burger"
              aria-label="Toggle travel menu"
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="travel-header__mobile">
            {TRAVEL_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="travel-header__mobile-link"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <a
              href="#travel-enquiry"
              className="travel-header__cta"
              onClick={() => setMobileOpen(false)}
            >
              Plan Your Trip
            </a>
          </div>
        )}
      </header>

      <main className="travel-main">
        {catalogLoading && (
          <div className="trv-api-status trv-api-status--loading" role="status">
            <div className="container">Syncing India travel catalog from server...</div>
          </div>
        )}
        {!catalogLoading && catalogError && (
          <div className="trv-api-status trv-api-status--error" role="alert">
            <div className="container trv-api-status__row">
              <span>Live travel catalog unavailable ({catalogError}). Showing local sample reference records.</span>
              <button type="button" onClick={refreshCatalog}>
                Retry
              </button>
            </div>
          </div>
        )}
        {children}
      </main>

      <footer className="travel-footer">
        <div className="container travel-footer__grid">
          <div>
            <BrandLogo name={cms.brand.name} tagline={cms.brand.tagline} variant="dark" />
            <p className="travel-footer__copy">
              Tailored airport pickups, vetted hotels, private chauffeurs, and guided Indian
              itineraries—crafted without medical commitments.
            </p>
          </div>
          <div>
            <h4>Popular Regions</h4>
            <ul>
              {cms.travel.destinations.map((d) => (
                <li key={d.id}>
                  <Link to={`/travel/destinations/${d.slug}`}>{d.city}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Travel Desk</h4>
            <ul>
              <li>{cms.brand.headquarters}</li>
              <li>{cms.brand.email}</li>
              <li>{cms.brand.phone}</li>
            </ul>
          </div>
        </div>
        <div className="container travel-footer__bottom">
          <p>&copy; {new Date().getFullYear()} {cms.brand.name} Travel Logistics.</p>
        </div>
      </footer>
    </div>
  );
}
