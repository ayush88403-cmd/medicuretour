import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CMS_DEFAULTS } from '@/data/cmsDefaults';
import { fetchCatalogBootstrap, HAS_REMOTE_API } from '@/services/cmsService';

const CmsContext = createContext(null);

function pickNonEmptyCatalog(remoteList, fallbackList) {
  return Array.isArray(remoteList) && remoteList.length > 0 ? remoteList : fallbackList;
}

export function CmsProvider({ children }) {
  const [remoteCatalog, setRemoteCatalog] = useState(null);
  const [catalogLoading, setCatalogLoading] = useState(HAS_REMOTE_API);
  const [catalogError, setCatalogError] = useState('');
  const [isRemoteConnected, setIsRemoteConnected] = useState(false);

  const loadBootstrap = useCallback(async () => {
    if (!HAS_REMOTE_API) {
      setCatalogLoading(false);
      setIsRemoteConnected(false);
      setCatalogError('Backend API URL (VITE_API_BASE_URL) is not configured.');
      return;
    }

    setCatalogLoading(true);
    setCatalogError('');
    try {
      const normalized = await fetchCatalogBootstrap();
      setRemoteCatalog(normalized);
      setIsRemoteConnected(true);
    } catch (err) {
      setIsRemoteConnected(false);
      setCatalogError(err?.message || 'Unable to load catalog data from backend API.');
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  const hasLiveCatalog = useMemo(() => {
    if (!remoteCatalog) return false;
    const med = remoteCatalog.medical || {};
    const trv = remoteCatalog.travel || {};
    return (
      (med.specialities?.length || 0) > 0 ||
      (med.treatments?.length || 0) > 0 ||
      (med.hospitals?.length || 0) > 0 ||
      (med.doctors?.length || 0) > 0 ||
      (trv.destinations?.length || 0) > 0 ||
      (trv.travelPackages?.length || 0) > 0
    );
  }, [remoteCatalog]);

  const cms = useMemo(() => {
    if (!remoteCatalog) {
      return CMS_DEFAULTS;
    }

    const medRemote = remoteCatalog.medical || {};
    const trvRemote = remoteCatalog.travel || {};

    return {
      ...CMS_DEFAULTS,
      medical: {
        ...CMS_DEFAULTS.medical,
        specialities: pickNonEmptyCatalog(medRemote.specialities, CMS_DEFAULTS.medical.specialities),
        treatments: pickNonEmptyCatalog(medRemote.treatments, CMS_DEFAULTS.medical.treatments),
        hospitals: pickNonEmptyCatalog(medRemote.hospitals, CMS_DEFAULTS.medical.hospitals),
        doctors: pickNonEmptyCatalog(medRemote.doctors, CMS_DEFAULTS.medical.doctors),
        waitingPeriods: pickNonEmptyCatalog(
          medRemote.waitingPeriods,
          CMS_DEFAULTS.medical.waitingPeriods
        ),
      },
      travel: {
        ...CMS_DEFAULTS.travel,
        destinations: pickNonEmptyCatalog(trvRemote.destinations, CMS_DEFAULTS.travel.destinations),
        travelPackages: pickNonEmptyCatalog(
          trvRemote.travelPackages,
          CMS_DEFAULTS.travel.travelPackages
        ),
      },
    };
  }, [remoteCatalog]);

  const resolveMedia = useCallback((mediaId, fallbackUrl) => {
    const found = CMS_DEFAULTS.mediaLibrary.find((item) => item.id === mediaId);
    if (found) return found;
    return {
      id: mediaId || 'fallback',
      title: 'Placeholder Image',
      url: fallbackUrl || CMS_DEFAULTS.mediaLibrary[0]?.url,
      fallbackUrl: CMS_DEFAULTS.mediaLibrary[0]?.fallbackUrl,
      alt: 'MedicureTour visual asset',
      isPlaceholder: true,
      attribution: 'Awaiting client media',
    };
  }, []);

  const value = useMemo(
    () => ({
      cms,
      isRemoteConnected,
      hasLiveCatalog,
      catalogLoading,
      catalogError,
      refreshCatalog: loadBootstrap,
      resolveMedia,
    }),
    [
      cms,
      isRemoteConnected,
      hasLiveCatalog,
      catalogLoading,
      catalogError,
      loadBootstrap,
      resolveMedia,
    ]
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
