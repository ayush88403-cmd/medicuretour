import { useState } from 'react';

export default function SmartImage({
  src,
  fallbackSrc,
  alt,
  className = '',
  loading = 'eager',
  isPlaceholder = false,
  placeholderBadge = '',
}) {
  const [currentSrc, setCurrentSrc] = useState(src);

  const handleError = () => {
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    }
  };

  if (placeholderBadge && isPlaceholder) {
    return (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <img
          src={currentSrc}
          alt={alt}
          className={className}
          loading={loading}
          onError={handleError}
        />
        <span
          style={{
            position: 'absolute',
            left: '10px',
            bottom: '10px',
            padding: '4px 9px',
            borderRadius: '9999px',
            fontSize: '0.7rem',
            fontWeight: 600,
            background: 'rgba(15, 23, 42, 0.78)',
            color: '#fff',
            backdropFilter: 'blur(4px)',
          }}
        >
          {placeholderBadge}
        </span>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={className}
      loading={loading}
      onError={handleError}
    />
  );
}
