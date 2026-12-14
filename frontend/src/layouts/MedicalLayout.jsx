import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShieldAlert, X } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import BrandLogo from '@/components/common/BrandLogo';
import './MedicalLayout.scss';

const MEDICAL_NAV = [
  { label: 'Overview', to: '/services/medical-travel-logistics', end: true },
  { label: 'Specialities', to: '/medical/specialities' },
  { label: 'Treatments', to: '/medical/treatments' },
  { label: 'Hospitals', to: '/medical/hospitals' },
  { label: 'Doctors', to: '/medical/doctors' },
  { label: 'Process', to: '/medical/process' },
  { label: 'Travel Support', to: '/medical/travel-assistance' },
];

export default function MedicalLayout({ children }) {
  const { cms, catalogLoading, catalogError, refreshCatalog } = useCms();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="theme-medical medical-shell">
      <div className="medical-topbar">
        <div className="container medical-topbar__inner">
          <span className="medical-topbar__notice">
            <ShieldAlert size={14} aria-hidden="true" />
            <span>
              International Patient Coordination · Sample hospital &amp; doctor entries are
              labelled for verification
            </span>
          </span>
          <div className="medical-topbar__links">
            <Link to="/">Main Home</Link>
            <Link to="/services/travel-logistics">Only Travel Logistics</Link>
          </div>
        </div>
      </div>

      <header className="medical-header">
        <div className="container medical-header__inner">
          <BrandLogo name={cms.brand.name} tagline="Medical & Travel Care" variant="dark" />

          <nav className="medical-header__nav" aria-label="Medical Discovery Navigation">
            {MEDICAL_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `medical-header__link ${isActive ? 'medical-header__link--active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="medical-header__actions">
            <Link to="/medical/enquiry" className="medical-header__cta">
              Medical Enquiry
            </Link>
            <button
              type="button"
              className="medical-header__burger"
              aria-label="Toggle medical menu"
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="medical-header__mobile">
            {MEDICAL_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="medical-header__mobile-link"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/medical/enquiry"
              className="medical-header__cta"
              onClick={() => setMobileOpen(false)}
            >
              Submit Medical Enquiry
            </Link>
          </div>
        )}
      </header>

      <main className="medical-main">
        {catalogLoading && (
          <div className="med-api-status med-api-status--loading" role="status">
            <div className="container">Syncing medical catalog from server...</div>
          </div>
        )}
        {!catalogLoading && catalogError && (
          <div className="med-api-status med-api-status--error" role="alert">
            <div className="container med-api-status__row">
              <span>Live catalog unavailable ({catalogError}). Showing local sample reference records.</span>
              <button type="button" onClick={refreshCatalog}>
                Retry
              </button>
            </div>
          </div>
        )}
        {children}
      </main>

      <footer className="medical-footer">
        <div className="container medical-footer__grid">
          <div>
            <BrandLogo name={cms.brand.name} tagline={cms.brand.tagline} variant="dark" />
            <p className="medical-footer__copy">
              Structured international patient coordination across accredited Indian hospitals,
              combined with recovery-aware accommodation and transfers.
            </p>
          </div>
          <div>
            <h4>Medical Discovery</h4>
            <ul>
              <li><Link to="/medical/specialities">Medical Specialities</Link></li>
              <li><Link to="/medical/treatments">Treatments &amp; Waiting Estimates</Link></li>
              <li><Link to="/medical/hospitals">Hospital Directory</Link></li>
              <li><Link to="/medical/doctors">Doctor Directory</Link></li>
            </ul>
          </div>
          <div>
            <h4>Patient Journey</h4>
            <ul>
              <li><Link to="/medical/enquiry?mode=guided">Guided Hospital Finder</Link></li>
              <li><Link to="/medical/process">Assistance Process</Link></li>
              <li><Link to="/medical/travel-assistance">Medical Travel Support</Link></li>
              <li><Link to="/services/travel-logistics">Only Travel Logistics</Link></li>
            </ul>
          </div>
          <div>
            <h4>Coordination Desk</h4>
            <ul>
              <li>{cms.brand.headquarters}</li>
              <li>{cms.brand.email}</li>
              <li>{cms.brand.phone}</li>
            </ul>
          </div>
        </div>
        <div className="container medical-footer__bottom">
          <p>
            Coordination disclaimer: MedicureTour facilitates hospital/doctor discovery and travel
            logistics. Waiting periods are agency estimates requiring hospital confirmation.
          </p>
        </div>
      </footer>
    </div>
  );
}
