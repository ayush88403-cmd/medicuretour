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
  { label: 'Process', to: '/medical/process' },
  { label: 'Travel Support', to: '/medical/travel-assistance' },
];

export default function MedicalLayout({ children }) {
  const { cms } = useCms();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="theme-medical medical-shell">
      <div className="medical-topbar">
        <div className="container medical-topbar__inner">
          <span className="medical-topbar__notice">
            <ShieldAlert size={14} aria-hidden="true" />
            <span>
              Medical Tourism Facilitation · Facilitating NABH-accredited care (subject to
              verified accreditation &amp; arrangements)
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

      <main className="medical-main">{children}</main>

      <footer className="medical-footer">
        <div className="container medical-footer__grid">
          <div>
            <BrandLogo name={cms.brand.name} tagline={cms.brand.tagline} variant="dark" />
            <p className="medical-footer__copy">
              MedicureTour is a medical tourism facilitator—not a hospital or physician—connecting
              international patients with suitable NABH-accredited hospital arrangements and
              recovery-aware Indian travel logistics.
            </p>
          </div>
          <div>
            <h4>Medical Facilitation</h4>
            <ul>
              <li><Link to="/medical/specialities">Medical Specialities</Link></li>
              <li><Link to="/medical/treatments">Treatments &amp; Pathways</Link></li>
              <li><Link to="/medical/process">48h Assessment Process</Link></li>
              <li><Link to="/medical/enquiry">Basic Enquiry Form</Link></li>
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
            Facilitation disclaimer: MedicureTour is a medical tourism facilitator—not a hospital or
            medical provider—and facilitates suitable NABH-accredited hospital arrangements subject
            to verification.
          </p>
          <nav className="medical-footer__legal" aria-label="Legal & Compliance Links">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms">Terms of Facilitation</Link>
            <Link to="/medical-disclaimer">Medical Disclaimer</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
