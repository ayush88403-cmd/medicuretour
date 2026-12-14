import { Link } from 'react-router-dom';
import './BrandLogo.scss';

export default function BrandLogo({
  name = 'MedicureTour',
  tagline = 'Travel • Heal • Explore',
  variant = 'light',
}) {
  return (
    <Link
      to="/"
      className={`brand-logo ${variant === 'dark' ? 'brand-logo--dark' : ''}`}
      aria-label={`${name} Home`}
    >
      <span className="brand-logo__emblem" aria-hidden="true">
        <svg viewBox="0 0 48 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Original lotus & care emblem */}
          <path
            d="M24 5C20.5 11.5 20.5 20.5 24 27C27.5 20.5 27.5 11.5 24 5Z"
            stroke="url(#goldGrad)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M24 27C18 24.5 13 18.5 13 11C17.5 12.5 21.5 17 24 27Z"
            stroke="url(#goldGrad)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M24 27C30 24.5 35 18.5 35 11C30.5 12.5 26.5 17 24 27Z"
            stroke="url(#goldGrad)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M24 28C16.5 27.5 9.5 24 6 18C11.5 18 18 21.5 24 28Z"
            stroke="url(#goldGrad)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M24 28C31.5 27.5 38.5 24 42 18C36.5 18 30 21.5 24 28Z"
            stroke="url(#goldGrad)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14 33H34"
            stroke="url(#goldGrad)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="goldGrad" x1="6" y1="5" x2="42" y2="33" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F2DCAB" />
              <stop offset="0.55" stopColor="#E5C384" />
              <stop offset="1" stopColor="#C89D54" />
            </linearGradient>
          </defs>
        </svg>
      </span>
      <span className="brand-logo__text">
        <span className="brand-logo__name">{name}</span>
        {tagline && <span className="brand-logo__tagline">{tagline}</span>}
      </span>
    </Link>
  );
}
