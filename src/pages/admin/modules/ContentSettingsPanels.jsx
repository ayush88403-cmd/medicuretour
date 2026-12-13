import { useState } from 'react';
import { useCms } from '@/context/CmsContext';

export function OverviewPanel() {
  const { cms } = useCms();

  const stats = [
    { label: 'Hospitals', value: cms.medical.hospitals.length },
    { label: 'Doctors', value: cms.medical.doctors.length },
    { label: 'Specialities', value: cms.medical.specialities.length },
    { label: 'Treatments', value: cms.medical.treatments.length },
    { label: 'Waiting Estimates', value: cms.medical.waitingPeriods.length },
    { label: 'Media Assets', value: cms.mediaLibrary.length },
    { label: 'Medical Enquiries', value: cms.admin.sampleMedicalEnquiries.length },
    { label: 'Travel Enquiries', value: cms.admin.sampleTravelEnquiries.length },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="adm-head">
        <div>
          <h1>Admin CMS Dashboard Overview</h1>
          <p>
            Manage every page, section, background photograph, clinical catalog, waiting period,
            and travel package without editing source code.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
        {stats.map((st) => (
          <div key={st.label} className="adm-card">
            <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>{st.label}</span>
            <div style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: 4 }}>{st.value}</div>
          </div>
        ))}
      </div>

      <div className="adm-card">
        <h2 style={{ fontSize: '1.05rem', marginBottom: 10 }}>Recent Audit History</h2>
        <ul style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.84rem' }}>
          {cms.admin.auditLogs.slice(0, 6).map((log) => (
            <li key={log.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span>
                <strong>{log.actor}:</strong> {log.action}
              </span>
              <span style={{ color: '#64748b' }}>{log.timestamp}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function PageManagerPanel() {
  const { draftCms, updateCmsSection } = useCms();
  const medLanding = draftCms.medical.pageConfig.landing;
  const medEnquiry = draftCms.medical.pageConfig.enquiryHero;

  const [medTitle, setMedTitle] = useState(medLanding.title);
  const [medSubtitle, setMedSubtitle] = useState(medLanding.subtitle);
  const [medQuickCta, setMedQuickCta] = useState(medLanding.quickFormCta);
  const [enqTitle, setEnqTitle] = useState(medEnquiry.title);
  const [enqSubtitle, setEnqSubtitle] = useState(medEnquiry.subtitle);

  const toggleSection = (pageId, sectionId) => {
    updateCmsSection(
      (prev) => ({
        ...prev,
        pages: prev.pages.map((p) =>
          p.id === pageId
            ? {
                ...p,
                sections: p.sections.map((s) =>
                  s.id === sectionId ? { ...s, visible: !s.visible } : s
                ),
              }
            : p
        ),
      }),
      { publish: false, auditAction: `Toggled section visibility (${sectionId})` }
    );
  };

  const toggleMedicalSection = (key) => {
    updateCmsSection(
      (prev) => ({
        ...prev,
        medical: {
          ...prev.medical,
          pageConfig: {
            ...prev.medical.pageConfig,
            landing: {
              ...prev.medical.pageConfig.landing,
              sectionVisibility: {
                ...prev.medical.pageConfig.landing.sectionVisibility,
                [key]: !prev.medical.pageConfig.landing.sectionVisibility?.[key],
              },
            },
          },
        },
      }),
      { publish: true, auditAction: `Toggled Medical section "${key}"` }
    );
  };

  const saveMedicalCopy = (e) => {
    e.preventDefault();
    updateCmsSection(
      (prev) => ({
        ...prev,
        medical: {
          ...prev.medical,
          pageConfig: {
            ...prev.medical.pageConfig,
            landing: {
              ...prev.medical.pageConfig.landing,
              title: medTitle,
              subtitle: medSubtitle,
              quickFormCta: medQuickCta,
            },
            enquiryHero: {
              ...prev.medical.pageConfig.enquiryHero,
              title: enqTitle,
              subtitle: enqSubtitle,
            },
          },
        },
      }),
      { publish: true, auditAction: 'Updated Medical Hero & Enquiry Hero headings' }
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="adm-head">
        <div>
          <h1>Page &amp; Section Management</h1>
          <p>Configure section visibility, medical hero copy, backgrounds, and draft/publish status.</p>
        </div>
      </div>

      <form className="adm-card" onSubmit={saveMedicalCopy}>
        <h2 style={{ fontSize: '1.05rem', marginBottom: 12 }}>
          Medical + Travel Hero &amp; Section Visibility
        </h2>
        <div className="adm-form-grid">
          <label>
            <span>Medical Landing Hero Title</span>
            <input value={medTitle} onChange={(e) => setMedTitle(e.target.value)} />
          </label>
          <label>
            <span>Medical Hero Quick Form CTA</span>
            <input value={medQuickCta} onChange={(e) => setMedQuickCta(e.target.value)} />
          </label>
          <label>
            <span>Medical Enquiry Hero Title</span>
            <input value={enqTitle} onChange={(e) => setEnqTitle(e.target.value)} />
          </label>
        </div>
        <div className="adm-form-grid" style={{ marginTop: 10 }}>
          <label>
            <span>Medical Landing Subtitle</span>
            <textarea rows={2} value={medSubtitle} onChange={(e) => setMedSubtitle(e.target.value)} />
          </label>
          <label>
            <span>Medical Enquiry Subtitle</span>
            <textarea rows={2} value={enqSubtitle} onChange={(e) => setEnqSubtitle(e.target.value)} />
          </label>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12, alignItems: 'center' }}>
          <button type="submit" className="adm-btn adm-btn--primary">
            Save Medical Headings
          </button>
          {Object.entries(medLanding.sectionVisibility || {}).map(([key, visible]) => (
            <button
              key={key}
              type="button"
              className={`adm-btn ${visible ? 'adm-btn--outline' : 'adm-btn--danger'}`}
              onClick={() => toggleMedicalSection(key)}
            >
              {key}: {visible ? 'Visible' : 'Hidden'}
            </button>
          ))}
        </div>
      </form>

      {draftCms.pages.map((page) => (
        <div key={page.id} className="adm-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
            <div>
              <h2 style={{ fontSize: '1.1rem' }}>{page.name}</h2>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Route: {page.slug}</span>
            </div>
            <span className="adm-pill adm-pill--green">{page.status}</span>
          </div>

          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Section</th>
                  <th>Visibility</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {page.sections.map((sec) => (
                  <tr key={sec.id}>
                    <td>{sec.order}</td>
                    <td>{sec.title}</td>
                    <td>
                      <span className={`adm-pill ${sec.visible ? 'adm-pill--green' : 'adm-pill--amber'}`}>
                        {sec.visible ? 'Visible' : 'Hidden'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="adm-btn adm-btn--outline"
                        onClick={() => toggleSection(page.id, sec.id)}
                      >
                        Toggle Visibility (Stage Draft)
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}

export function HomepageEditorPanel() {
  const { draftCms, updateCmsSection } = useCms();
  const [eyebrow, setEyebrow] = useState(draftCms.hero.eyebrow);
  const [headlinePrimary, setHeadlinePrimary] = useState(draftCms.hero.headlinePrimary);
  const [headlineAccent, setHeadlineAccent] = useState(draftCms.hero.headlineAccent);
  const [subtitle, setSubtitle] = useState(draftCms.hero.subtitle);
  const [trustLabel, setTrustLabel] = useState(draftCms.hero.trustLabel);

  const saveHero = (publish) => {
    updateCmsSection(
      (prev) => ({
        ...prev,
        hero: {
          ...prev.hero,
          eyebrow,
          headlinePrimary,
          headlineAccent,
          subtitle,
          trustLabel,
        },
      }),
      { publish, auditAction: 'Updated Homepage hero text' }
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="adm-head">
        <div>
          <h1>Homepage Content Manager</h1>
          <p>Update homepage headings and trust labels while preserving the approved layout.</p>
        </div>
      </div>

      <div className="adm-card">
        <div className="adm-form-grid">
          <label>
            <span>Eyebrow</span>
            <input value={eyebrow} onChange={(e) => setEyebrow(e.target.value)} />
          </label>
          <label>
            <span>Headline Line 1</span>
            <input value={headlinePrimary} onChange={(e) => setHeadlinePrimary(e.target.value)} />
          </label>
          <label>
            <span>Headline Accent Line</span>
            <input value={headlineAccent} onChange={(e) => setHeadlineAccent(e.target.value)} />
          </label>
          <label>
            <span>Subtitle</span>
            <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
          </label>
          <label>
            <span>Trust Strip Label</span>
            <input value={trustLabel} onChange={(e) => setTrustLabel(e.target.value)} />
          </label>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
          <button type="button" className="adm-btn adm-btn--outline" onClick={() => saveHero(false)}>
            Save as Draft
          </button>
          <button type="button" className="adm-btn adm-btn--primary" onClick={() => saveHero(true)}>
            Publish Changes
          </button>
        </div>
      </div>
    </div>
  );
}

export function SeoPanel() {
  const { cms, updateCmsSection } = useCms();
  const [route, setRoute] = useState(cms.admin.seoPages[0]?.route || '/');
  const current = cms.admin.seoPages.find((p) => p.route === route) || cms.admin.seoPages[0];
  const [title, setTitle] = useState(current?.title || '');
  const [description, setDescription] = useState(current?.description || '');

  const handleSelect = (newRoute) => {
    setRoute(newRoute);
    const found = cms.admin.seoPages.find((p) => p.route === newRoute);
    setTitle(found?.title || '');
    setDescription(found?.description || '');
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateCmsSection(
      (prev) => ({
        ...prev,
        admin: {
          ...prev.admin,
          seoPages: prev.admin.seoPages.map((p) =>
            p.route === route ? { ...p, title, description } : p
          ),
        },
      }),
      { publish: true, auditAction: `Updated SEO metadata for ${route}` }
    );
  };

  return (
    <div className="adm-card">
      <div className="adm-head">
        <div>
          <h1>SEO Metadata Manager</h1>
          <p>Manage per-route SEO titles and descriptions across MedicureTour.</p>
        </div>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="adm-form-grid">
          <label>
            <span>Target Route</span>
            <select value={route} onChange={(e) => handleSelect(e.target.value)}>
              {cms.admin.seoPages.map((p) => (
                <option key={p.route} value={p.route}>
                  {p.route}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>SEO Title</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
        </div>
        <div className="adm-form-grid">
          <label>
            <span>Meta Description</span>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
        </div>
        <button type="submit" className="adm-btn adm-btn--primary" style={{ alignSelf: 'flex-start' }}>
          Save SEO Metadata
        </button>
      </form>
    </div>
  );
}

export function SettingsPanel() {
  const { cms, updateCmsSection } = useCms();
  const [name, setName] = useState(cms.brand.name);
  const [tagline, setTagline] = useState(cms.brand.tagline);
  const [email, setEmail] = useState(cms.brand.email);
  const [phone, setPhone] = useState(cms.brand.phone);
  const [headquarters, setHeadquarters] = useState(cms.brand.headquarters);

  const handleSave = (e) => {
    e.preventDefault();
    updateCmsSection(
      (prev) => ({
        ...prev,
        brand: { name, tagline, email, phone, headquarters },
      }),
      { publish: true, auditAction: 'Updated Website Brand & Contact Settings' }
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <form className="adm-card" onSubmit={handleSave}>
        <div className="adm-head">
          <div>
            <h1>Website Settings &amp; Contact Info</h1>
            <p>Global brand identity, desk contact details, and footer metadata.</p>
          </div>
        </div>
        <div className="adm-form-grid">
          <label>
            <span>Brand Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            <span>Tagline</span>
            <input value={tagline} onChange={(e) => setTagline(e.target.value)} />
          </label>
          <label>
            <span>Desk Email</span>
            <input value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            <span>Desk Phone</span>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
          <label>
            <span>Headquarters</span>
            <input value={headquarters} onChange={(e) => setHeadquarters(e.target.value)} />
          </label>
        </div>
        <button type="submit" className="adm-btn adm-btn--primary" style={{ marginTop: 14 }}>
          Save Website Settings
        </button>
      </form>

      <div className="adm-card">
        <h2 style={{ fontSize: '1.05rem', marginBottom: 12 }}>Full CMS Audit Log</h2>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Actor</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {cms.admin.auditLogs.map((log) => (
                <tr key={log.id}>
                  <td>{log.timestamp}</td>
                  <td>{log.actor}</td>
                  <td>{log.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
