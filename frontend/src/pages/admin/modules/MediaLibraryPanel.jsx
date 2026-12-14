import { useState } from 'react';
import { FolderOpen, ImagePlus, Trash2 } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import SmartImage from '@/components/common/SmartImage';

export default function MediaLibraryPanel() {
  const { cms, updateCmsSection } = useCms();
  const [folderFilter, setFolderFilter] = useState('all');
  const [title, setTitle] = useState('');
  const [folder, setFolder] = useState('homepage');
  const [url, setUrl] = useState('');
  const [mobileUrl, setMobileUrl] = useState('');
  const [alt, setAlt] = useState('');
  const [attribution, setAttribution] = useState('');
  const [license, setLicense] = useState('Client Provided / Licensed');

  const folders = Array.from(new Set(cms.mediaLibrary.map((m) => m.folder)));
  const filtered = cms.mediaLibrary.filter(
    (m) => folderFilter === 'all' || m.folder === folderFilter
  );

  const handleAddMedia = (e) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    const newItem = {
      id: `media-${Date.now()}`,
      title: title.trim(),
      folder,
      url: url.trim(),
      mobileUrl: mobileUrl.trim() || url.trim(),
      fallbackUrl: url.trim(),
      alt: alt.trim() || title.trim(),
      attribution: attribution.trim() || 'Uploaded by Admin',
      license: license.trim(),
      isPlaceholder: false,
      assignedTo: [],
    };
    updateCmsSection(
      (prev) => ({
        ...prev,
        mediaLibrary: [newItem, ...prev.mediaLibrary],
      }),
      { publish: true, auditAction: `Added media asset "${newItem.title}"` }
    );
    setTitle('');
    setUrl('');
    setMobileUrl('');
    setAlt('');
    setAttribution('');
  };

  const handleLocalPreviewFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    if (!title) setTitle(file.name.replace(/\.[^.]+$/, ''));
  };

  const assignBackground = (mediaItem, slot) => {
    updateCmsSection(
      (prev) => {
        if (slot === 'home.hero') {
          return {
            ...prev,
            hero: {
              ...prev.hero,
              backgroundImage: {
                ...prev.hero.backgroundImage,
                mediaId: mediaItem.id,
                url: mediaItem.url,
                alt: mediaItem.alt,
              },
            },
          };
        }
        if (slot === 'medical.hero') {
          return {
            ...prev,
            medical: {
              ...prev.medical,
              pageConfig: {
                ...prev.medical.pageConfig,
                landing: {
                  ...prev.medical.pageConfig.landing,
                  heroMediaId: mediaItem.id,
                },
              },
            },
          };
        }
        if (slot === 'medical.enquiryHero') {
          return {
            ...prev,
            medical: {
              ...prev.medical,
              pageConfig: {
                ...prev.medical.pageConfig,
                enquiryHero: {
                  ...prev.medical.pageConfig.enquiryHero,
                  heroMediaId: mediaItem.id,
                },
              },
            },
          };
        }
        if (slot === 'medical.travelBanner') {
          return {
            ...prev,
            medical: {
              ...prev.medical,
              pageConfig: {
                ...prev.medical.pageConfig,
                landing: {
                  ...prev.medical.pageConfig.landing,
                  travelSupportBanner: {
                    ...prev.medical.pageConfig.landing.travelSupportBanner,
                    backgroundMediaId: mediaItem.id,
                  },
                },
              },
            },
          };
        }
        if (slot === 'travel.hero') {
          return {
            ...prev,
            travel: {
              ...prev.travel,
              pageConfig: {
                ...prev.travel.pageConfig,
                heroMediaId: mediaItem.id,
              },
            },
          };
        }
        return prev;
      },
      { publish: true, auditAction: `Assigned "${mediaItem.title}" to ${slot}` }
    );
  };

  const removeMedia = (id) => {
    updateCmsSection(
      (prev) => ({
        ...prev,
        mediaLibrary: prev.mediaLibrary.filter((m) => m.id !== id),
      }),
      { publish: true, auditAction: `Removed media asset ${id}` }
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="adm-head">
        <div>
          <h1>Centralized Media Library &amp; Background Manager</h1>
          <p>
            Public website photography only (sensitive patient medical documents are stored
            separately). Zero AI-generated images allowed.
          </p>
        </div>
      </div>

      <form className="adm-card" onSubmit={handleAddMedia}>
        <h2 style={{ fontSize: '1.05rem', marginBottom: 12 }}>
          <ImagePlus size={17} style={{ display: 'inline', marginRight: 6 }} />
          Add or Preview Photograph
        </h2>
        <div className="adm-form-grid">
          <label>
            <span>Title *</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label>
            <span>Folder / Category</span>
            <select value={folder} onChange={(e) => setFolder(e.target.value)}>
              <option value="homepage">homepage</option>
              <option value="medical-facilities">medical-facilities</option>
              <option value="doctors">doctors</option>
              <option value="destinations">destinations</option>
              <option value="hotels">hotels</option>
            </select>
          </label>
          <label>
            <span>Desktop Image URL *</span>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              required
            />
          </label>
          <label>
            <span>Mobile Image URL (Optional)</span>
            <input
              value={mobileUrl}
              onChange={(e) => setMobileUrl(e.target.value)}
              placeholder="https://..."
            />
          </label>
          <label>
            <span>Alt Text / Description</span>
            <input value={alt} onChange={(e) => setAlt(e.target.value)} />
          </label>
          <label>
            <span>Attribution / Source</span>
            <input value={attribution} onChange={(e) => setAttribution(e.target.value)} />
          </label>
          <label>
            <span>License Details</span>
            <input value={license} onChange={(e) => setLicense(e.target.value)} />
          </label>
          <label>
            <span>Local File Preview Upload</span>
            <input type="file" accept="image/*" onChange={handleLocalPreviewFile} />
          </label>
        </div>
        <button type="submit" className="adm-btn adm-btn--primary" style={{ marginTop: 14 }}>
          Add to Media Library
        </button>
      </form>

      <div className="adm-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <FolderOpen size={16} /> Filter Folder ({filtered.length} assets)
          </strong>
          <select
            value={folderFilter}
            onChange={(e) => setFolderFilter(e.target.value)}
            style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #e2e8f0' }}
          >
            <option value="all">All Folders</option>
            {folders.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 16 }}>
          {filtered.map((item) => (
            <article
              key={item.id}
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ height: 150, background: '#f1f5f9' }}>
                <SmartImage
                  src={item.url}
                  fallbackSrc={item.fallbackUrl}
                  alt={item.alt}
                  isPlaceholder={item.isPlaceholder}
                  placeholderBadge={item.isPlaceholder ? 'Placeholder' : ''}
                />
              </div>
              <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                <strong style={{ fontSize: '0.9rem' }}>{item.title}</strong>
                <span className="adm-pill">{item.folder}</span>
                <p style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  {item.attribution} · {item.license}
                </p>

                <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: 6, paddingTop: 6 }}>
                  <button
                    type="button"
                    className="adm-btn adm-btn--outline"
                    style={{ fontSize: '0.72rem', padding: '5px 8px' }}
                    onClick={() => assignBackground(item, 'home.hero')}
                  >
                    Set Home BG
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn--outline"
                    style={{ fontSize: '0.72rem', padding: '5px 8px' }}
                    onClick={() => assignBackground(item, 'medical.hero')}
                  >
                    Set Medical Hero
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn--outline"
                    style={{ fontSize: '0.72rem', padding: '5px 8px' }}
                    onClick={() => assignBackground(item, 'medical.enquiryHero')}
                  >
                    Set Enquiry Hero
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn--outline"
                    style={{ fontSize: '0.72rem', padding: '5px 8px' }}
                    onClick={() => assignBackground(item, 'medical.travelBanner')}
                  >
                    Set Med Travel BG
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn--outline"
                    style={{ fontSize: '0.72rem', padding: '5px 8px' }}
                    onClick={() => assignBackground(item, 'travel.hero')}
                  >
                    Set Travel BG
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn--danger"
                    style={{ padding: '5px 8px' }}
                    onClick={() => removeMedia(item.id)}
                    aria-label={`Remove ${item.title}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
