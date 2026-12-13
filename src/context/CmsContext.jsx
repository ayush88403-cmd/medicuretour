import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CMS_DEFAULTS } from '@/data/cmsDefaults';
import { HAS_REMOTE_API } from '@/services/cmsService';

const CmsContext = createContext(null);

export function CmsProvider({ children }) {
  const [cmsState, setCmsState] = useState(CMS_DEFAULTS);
  const [draftState, setDraftState] = useState(CMS_DEFAULTS);
  const [hasUnpublishedDraft, setHasUnpublishedDraft] = useState(false);

  const appendAudit = useCallback((actor, action) => {
    const entry = {
      id: `log-${Date.now()}`,
      actor: actor || 'Admin Preview',
      action,
      timestamp: new Date().toLocaleString(),
    };
    setCmsState((prev) => ({
      ...prev,
      admin: {
        ...prev.admin,
        auditLogs: [entry, ...(prev.admin?.auditLogs || [])],
      },
    }));
  }, []);

  /**
   * Updates draft CMS content. Can be published immediately or staged as draft.
   */
  const updateCmsSection = useCallback(
    (updater, { publish = true, auditAction = 'Updated CMS content' } = {}) => {
      setDraftState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
        if (publish) {
          setCmsState(next);
          setHasUnpublishedDraft(false);
        } else {
          setHasUnpublishedDraft(true);
        }
        return next;
      });
      appendAudit('Admin Desk', publish ? `${auditAction} (Published)` : `${auditAction} (Draft)`);
    },
    [appendAudit]
  );

  const publishDraft = useCallback(() => {
    setCmsState(draftState);
    setHasUnpublishedDraft(false);
    appendAudit('Admin Desk', 'Published staged CMS draft changes');
  }, [appendAudit, draftState]);

  const discardDraft = useCallback(() => {
    setDraftState(cmsState);
    setHasUnpublishedDraft(false);
  }, [cmsState]);

  const resolveMedia = useCallback(
    (mediaId, fallbackUrl) => {
      const found = cmsState.mediaLibrary.find((item) => item.id === mediaId);
      if (found) return found;
      return {
        id: mediaId || 'fallback',
        title: 'Placeholder Image',
        url: fallbackUrl || cmsState.mediaLibrary[0]?.url,
        fallbackUrl: cmsState.mediaLibrary[0]?.fallbackUrl,
        alt: 'MedicureTour visual asset',
        isPlaceholder: true,
        attribution: 'Awaiting client media',
      };
    },
    [cmsState.mediaLibrary]
  );

  const value = useMemo(
    () => ({
      cms: cmsState,
      draftCms: draftState,
      hasUnpublishedDraft,
      isRemoteConnected: HAS_REMOTE_API,
      updateCmsSection,
      publishDraft,
      discardDraft,
      resolveMedia,
    }),
    [
      cmsState,
      draftState,
      hasUnpublishedDraft,
      updateCmsSection,
      publishDraft,
      discardDraft,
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
