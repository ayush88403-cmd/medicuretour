import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Headphones, Menu, X } from 'lucide-react';
import BrandLogo from '@/components/common/BrandLogo';
import './Navbar.scss';

export default function Navbar({ brand, navigation, onOpenInquiry }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [location.pathname, location.hash]);

  const isHome = location.pathname === '/';

  return (
    <header
      className={`site-navbar ${isScrolled || !isHome ? 'site-navbar--solid' : ''}`}
    >
      <div className="container site-navbar__inner">
        <BrandLogo name={brand.name} tagline={brand.tagline} />

        <nav className="site-navbar__nav" aria-label="Main Navigation">
          <ul className="site-navbar__list">
            {navigation.items.map((item) => {
              const hasChildren = Array.isArray(item.children) && item.children.length > 0;
              const isDropdownOpen = openDropdown === item.id;

              if (hasChildren) {
                return (
                  <li
                    key={item.id}
                    className="site-navbar__item site-navbar__item--dropdown"
                    onMouseEnter={() => setOpenDropdown(item.id)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <button
                      type="button"
                      className="site-navbar__link site-navbar__dropdown-trigger"
                      aria-expanded={isDropdownOpen}
                      onClick={() =>
                        setOpenDropdown((prev) => (prev === item.id ? null : item.id))
                      }
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        size={14}
                        className={`site-navbar__chevron ${
                          isDropdownOpen ? 'site-navbar__chevron--open' : ''
                        }`}
                      />
                    </button>

                    {isDropdownOpen && (
                      <div className="site-navbar__dropdown" role="menu">
                        {item.children.map((child) => (
                          <Link
                            key={child.id}
                            to={child.path}
                            className="site-navbar__dropdown-link"
                            role="menuitem"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </li>
                );
              }

              return (
                <li key={item.id} className="site-navbar__item">
                  <NavLink
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) =>
                      `site-navbar__link ${isActive ? 'site-navbar__link--active' : ''}`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="site-navbar__actions">
          <button
            type="button"
            className="site-navbar__cta"
            onClick={() => onOpenInquiry?.()}
          >
            <Headphones size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>{navigation.ctaLabel}</span>
          </button>

          <button
            type="button"
            className="site-navbar__burger"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="site-navbar__mobile">
          <ul className="site-navbar__mobile-list">
            {navigation.items.map((item) => (
              <li key={item.id} className="site-navbar__mobile-item">
                <Link to={item.path} className="site-navbar__mobile-link">
                  {item.label}
                </Link>
                {item.children && (
                  <ul className="site-navbar__mobile-sublist">
                    {item.children.map((child) => (
                      <li key={child.id}>
                        <Link to={child.path} className="site-navbar__mobile-sublink">
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="site-navbar__mobile-cta"
            onClick={() => {
              setMobileOpen(false);
              onOpenInquiry?.();
            }}
          >
            <Headphones size={16} aria-hidden="true" />
            <span>{navigation.ctaLabel}</span>
          </button>
        </div>
      )}
    </header>
  );
}
