import { createContext, useCallback, useContext, useMemo } from 'react';
import { CMS_DEFAULTS } from '@/data/cmsDefaults';

const CmsContext = createContext(null);

export function CmsProvider({ children }) {
  const resolveMedia = useCallback((mediaId, fallbackUrl) => {
    const found = CMS_DEFAULTS.mediaLibrary.find((item) => item.id === mediaId);
    if (found) return found;
    return {
      id: mediaId || 'fallback',
      title: 'Placeholder Image',
      url: fallbackUrl || CMS_DEFAULTS.mediaLibrary[0]?.url,
      fallbackUrl: CMS_DEFAULTS.mediaLibrary[0]?.fallbackUrl,
      alt: 'MedicureTour visual asset',
      isPlaceholder: false,
      attribution: 'Stock Photography',
    };
  }, []);

  const value = useMemo(
    () => ({
      cms: CMS_DEFAULTS,
      isRemoteConnected: false,
      hasLiveCatalog: false,
      catalogLoading: false,
      catalogError: '',
      refreshCatalog: () => {},
      resolveMedia,
    }),
    [resolveMedia]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used within a CmsProvider');
  }
  return ctx;
}
