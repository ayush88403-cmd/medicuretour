import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ExternalLink, Lock, LogOut, Menu, X } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { adminLogin } from '@/services/cmsService';
import BrandLogo from '@/components/common/BrandLogo';
import './AdminLayout.scss';

export const ADMIN_MODULES = [
  { key: 'overview', label: '1. Dashboard Overview', group: 'Core' },
  { key: 'pages', label: '2. Page & Section Manager', group: 'CMS' },
  { key: 'media', label: '3. Media Library & Backgrounds', group: 'CMS' },
  { key: 'homepage', label: '4. Homepage Content', group: 'CMS' },
  { key: 'hospitals', label: '5. Hospitals', group: 'Medical' },
  { key: 'doctors', label: '6. Doctors', group: 'Medical' },
  { key: 'specialities', label: '7. Specialities', group: 'Medical' },
  { key: 'treatments', label: '8. Treatments', group: 'Medical' },
  { key: 'waiting-periods', label: '9. Waiting Periods', group: 'Medical' },
  { key: 'destinations', label: '10. Destinations', group: 'Travel' },
  { key: 'hotels', label: '11. Hotels & Stays', group: 'Travel' },
  { key: 'packages', label: '12. Travel Packages', group: 'Travel' },
  { key: 'enquiries', label: '13. Medical Enquiries', group: 'Operations' },
  { key: 'travel-enquiries', label: '14. Travel Enquiries', group: 'Operations' },
  { key: 'patients', label: '15. Patients & Customers', group: 'Operations' },
  { key: 'bookings', label: '16. Bookings', group: 'Finance' },
  { key: 'payments', label: '17. Payments & Terms', group: 'Finance' },
  { key: 'users', label: '18. Users & Roles', group: 'System' },
  { key: 'seo', label: '19. SEO Manager', group: 'System' },
  { key: 'settings', label: '20. Website Settings & Logs', group: 'System' },
];

export default function AdminLayout({ children }) {
  const { cms, isRemoteConnected, hasUnpublishedDraft, publishDraft, discardDraft } = useCms();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authSession, setAuthSession] = useState(null);
  const [email, setEmail] = useState('admin@medicuretour.com');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await adminLogin({ email, password });
      setAuthSession(res.user);
    } catch (err) {
      setLoginError(err.message || 'Authentication failed');
    }
  };

  if (!authSession) {
    return (
      <div className="theme-admin admin-login-page">
        <div className="admin-login-card">
          <BrandLogo name={cms.brand.name} tagline="Admin CMS Portal" variant="dark" />
          <h1>Sign In to Admin CMS</h1>
          <p className="admin-login-card__sub">
            {isRemoteConnected
              ? 'Authenticate with your MedicureTour administrator account.'
              : 'Local Preview Mode: Backend API is not configured yet. Enter Preview Mode to inspect and test all 20 CMS modules without persistent DB writes.'}
          </p>

          <form onSubmit={handleLogin} className="admin-login-form">
            <label>
              <span>Admin Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              <span>Password {isRemoteConnected ? '*' : '(optional in preview)'}</span>
              <input
                type="password"
                required={isRemoteConnected}
                placeholder={isRemoteConnected ? 'Enter password' : 'Local preview mode'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {loginError && <p className="admin-login-error">{loginError}</p>}
            <button type="submit" className="adm-btn adm-btn--primary">
              <Lock size={15} />
              <span>{isRemoteConnected ? 'Sign In' : 'Enter CMS Preview'}</span>
            </button>
          </form>

          <Link to="/" className="admin-login-back">
            ← Return to Public Website
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="theme-admin admin-shell">
      <aside className={`admin-sidebar ${sidebarOpen ? 'admin-sidebar--open' : ''}`}>
        <div className="admin-sidebar__brand">
          <BrandLogo name={cms.brand.name} tagline="CMS Control" variant="dark" />
          <button
            type="button"
            className="admin-sidebar__close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="admin-sidebar__nav" aria-label="Admin CMS Modules">
          {ADMIN_MODULES.map((mod) => (
            <NavLink
              key={mod.key}
              to={mod.key === 'overview' ? '/admin' : `/admin/${mod.key}`}
              end={mod.key === 'overview'}
              className={({ isActive }) =>
                `admin-sidebar__link ${isActive ? 'admin-sidebar__link--active' : ''}`
              }
              onClick={() => setSidebarOpen(false)}
            >
              {mod.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="admin-workspace">
        <header className="admin-topbar">
          <div className="admin-topbar__left">
            <button
              type="button"
              className="admin-topbar__burger"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>

            <span
              className={`admin-status-pill ${
                isRemoteConnected ? 'admin-status-pill--live' : 'admin-status-pill--preview'
              }`}
            >
              {isRemoteConnected ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
              <span>
                {isRemoteConnected
                  ? 'Connected to Express + MongoDB API'
                  : 'Local Session Preview (No Remote DB Connected)'}
              </span>
            </span>
          </div>

          <div className="admin-topbar__right">
            {hasUnpublishedDraft && (
              <div className="admin-draft-bar">
                <span>Unpublished Draft</span>
                <button type="button" className="adm-btn adm-btn--primary" onClick={publishDraft}>
                  Publish
                </button>
                <button type="button" className="adm-btn adm-btn--outline" onClick={discardDraft}>
                  Discard
                </button>
              </div>
            )}

            <Link to="/" className="adm-btn adm-btn--outline" target="_blank" rel="noreferrer">
              <ExternalLink size={14} />
              <span>Preview Site</span>
            </Link>

            <button
              type="button"
              className="adm-btn adm-btn--outline"
              onClick={() => setAuthSession(null)}
              title={`Signed in as ${authSession.email}`}
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
