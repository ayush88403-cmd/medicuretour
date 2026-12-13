import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useCms } from '@/context/CmsContext';

export function HospitalsAdminPanel() {
  const { cms, updateCmsSection } = useCms();
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [overview, setOverview] = useState('');
  const [facilitiesText, setFacilitiesText] = useState('International Patient Desk, 24/7 ICU');
  const [mediaId, setMediaId] = useState(cms.mediaLibrary[2]?.id || '');

  const hospitals = cms.medical.hospitals.filter((h) =>
    h.name.toLowerCase().includes(search.toLowerCase()) ||
    h.location.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim() || !city.trim()) return;
    const newHospital = {
      id: `hosp-${Date.now()}`,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: name.trim(),
      location: city.trim(),
      city: city.trim(),
      state: city.trim(),
      isSampleData: false,
      verificationLabel: 'Verified Client Entry',
      mediaId,
      galleryMediaIds: [mediaId],
      overview: overview.trim() || 'Hospital profile added via Admin CMS.',
      facilities: facilitiesText.split(',').map((s) => s.trim()).filter(Boolean),
      specialityIds: [cms.medical.specialities[0]?.id].filter(Boolean),
      treatmentIds: [cms.medical.treatments[0]?.id].filter(Boolean),
      published: true,
    };

    updateCmsSection(
      (prev) => ({
        ...prev,
        medical: {
          ...prev.medical,
          hospitals: [newHospital, ...prev.medical.hospitals],
        },
      }),
      { publish: true, auditAction: `Added hospital "${newHospital.name}"` }
    );
    setName('');
    setCity('');
    setOverview('');
  };

  const togglePublish = (id) => {
    updateCmsSection(
      (prev) => ({
        ...prev,
        medical: {
          ...prev.medical,
          hospitals: prev.medical.hospitals.map((h) =>
            h.id === id ? { ...h, published: !h.published } : h
          ),
        },
      }),
      { publish: true, auditAction: `Toggled publish status for hospital ${id}` }
    );
  };

  const removeHospital = (id) => {
    updateCmsSection(
      (prev) => ({
        ...prev,
        medical: {
          ...prev.medical,
          hospitals: prev.medical.hospitals.filter((h) => h.id !== id),
        },
      }),
      { publish: true, auditAction: `Removed hospital ${id}` }
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="adm-head">
        <div>
          <h1>Hospital Management</h1>
          <p>Add verified hospitals, assign Media Library photographs, and control publishing.</p>
        </div>
      </div>

      <form className="adm-card" onSubmit={handleAdd}>
        <h2 style={{ fontSize: '1.05rem', marginBottom: 12 }}>Add Hospital Profile</h2>
        <div className="adm-form-grid">
          <label>
            <span>Hospital Name *</span>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            <span>City / Location *</span>
            <input value={city} onChange={(e) => setCity(e.target.value)} required />
          </label>
          <label>
            <span>Primary Photograph (from Media Library)</span>
            <select value={mediaId} onChange={(e) => setMediaId(e.target.value)}>
              {cms.mediaLibrary.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Facilities (comma-separated)</span>
            <input value={facilitiesText} onChange={(e) => setFacilitiesText(e.target.value)} />
          </label>
        </div>
        <div className="adm-form-grid" style={{ marginTop: 12 }}>
          <label>
            <span>Overview</span>
            <textarea rows={2} value={overview} onChange={(e) => setOverview(e.target.value)} />
          </label>
        </div>
        <button type="submit" className="adm-btn adm-btn--primary" style={{ marginTop: 12 }}>
          Add Hospital
        </button>
      </form>

      <div className="adm-card">
        <input
          type="search"
          placeholder="Search hospitals..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ marginBottom: 14, padding: '8px 12px', borderRadius: 8, border: '1px solid #e2e8f0', width: '100%', maxWidth: 340 }}
        />
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Hospital</th>
                <th>Location</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {hospitals.map((h) => (
                <tr key={h.id}>
                  <td>
                    <strong>{h.name}</strong>
                    {h.isSampleData && (
                      <div><span className="adm-pill adm-pill--amber">Sample Data</span></div>
                    )}
                  </td>
                  <td>{h.location}</td>
                  <td>
                    <span className={`adm-pill ${h.published ? 'adm-pill--green' : 'adm-pill--amber'}`}>
                      {h.published ? 'Published' : 'Unpublished'}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="adm-btn adm-btn--outline" onClick={() => togglePublish(h.id)}>
                      {h.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button type="button" className="adm-btn adm-btn--danger" onClick={() => removeHospital(h.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function DoctorsAdminPanel() {
  const { cms, updateCmsSection } = useCms();
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [experience, setExperience] = useState('');
  const [specialityId, setSpecialityId] = useState(cms.medical.specialities[0]?.id || '');
  const [hospitalId, setHospitalId] = useState(cms.medical.hospitals[0]?.id || '');
  const [mediaId, setMediaId] = useState('media-doctor-placeholder-a');

  const doctors = cms.medical.doctors.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.location.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const hospital = cms.medical.hospitals.find((h) => h.id === hospitalId);
    const newDoctor = {
      id: `doc-${Date.now()}`,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: name.trim(),
      isSampleData: false,
      verificationLabel: 'Verified Doctor Entry',
      mediaId,
      specialityId,
      hospitalId,
      location: hospital?.location || 'India',
      qualifications: qualifications.trim() || 'Qualifications added via CMS',
      experience: experience.trim() || 'Experience added via CMS',
      bio: 'Consultant profile managed via MedicureTour Admin CMS.',
      treatmentIds: [cms.medical.treatments[0]?.id].filter(Boolean),
      published: true,
    };

    updateCmsSection(
      (prev) => ({
        ...prev,
        medical: {
          ...prev.medical,
          doctors: [newDoctor, ...prev.medical.doctors],
        },
      }),
      { publish: true, auditAction: `Added doctor "${newDoctor.name}"` }
    );
    setName('');
    setQualifications('');
    setExperience('');
  };

  const togglePublish = (id) => {
    updateCmsSection(
      (prev) => ({
        ...prev,
        medical: {
          ...prev.medical,
          doctors: prev.medical.doctors.map((d) =>
            d.id === id ? { ...d, published: !d.published } : d
          ),
        },
      }),
      { publish: true, auditAction: `Toggled publish status for doctor ${id}` }
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="adm-head">
        <div>
          <h1>Doctor Management</h1>
          <p>Manage verified doctor profiles, qualifications, hospital affiliations, and photos.</p>
        </div>
      </div>

      <form className="adm-card" onSubmit={handleAdd}>
        <div className="adm-form-grid">
          <label>
            <span>Doctor Name *</span>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            <span>Speciality</span>
            <select value={specialityId} onChange={(e) => setSpecialityId(e.target.value)}>
              {cms.medical.specialities.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Affiliated Hospital</span>
            <select value={hospitalId} onChange={(e) => setHospitalId(e.target.value)}>
              {cms.medical.hospitals.map((h) => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Photo (Media Library)</span>
            <select value={mediaId} onChange={(e) => setMediaId(e.target.value)}>
              {cms.mediaLibrary.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Qualifications</span>
            <input value={qualifications} onChange={(e) => setQualifications(e.target.value)} />
          </label>
          <label>
            <span>Experience</span>
            <input value={experience} onChange={(e) => setExperience(e.target.value)} />
          </label>
        </div>
        <button type="submit" className="adm-btn adm-btn--primary" style={{ marginTop: 12 }}>
          Add Doctor Profile
        </button>
      </form>

      <div className="adm-card">
        <input
          type="search"
          placeholder="Search doctors..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ marginBottom: 14, padding: '8px 12px', borderRadius: 8, border: '1px solid #e2e8f0', width: '100%', maxWidth: 340 }}
        />
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Speciality</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((d) => {
                const spec = cms.medical.specialities.find((s) => s.id === d.specialityId);
                return (
                  <tr key={d.id}>
                    <td>
                      <strong>{d.name}</strong>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{d.location}</div>
                    </td>
                    <td>{spec?.name || d.specialityId}</td>
                    <td>
                      <span className={`adm-pill ${d.published ? 'adm-pill--green' : 'adm-pill--amber'}`}>
                        {d.published ? 'Published' : 'Unpublished'}
                      </span>
                    </td>
                    <td>
                      <button type="button" className="adm-btn adm-btn--outline" onClick={() => togglePublish(d.id)}>
                        {d.published ? 'Unpublish' : 'Publish'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function SpecialitiesAdminPanel() {
  const { cms, updateCmsSection } = useCms();
  const [name, setName] = useState('');
  const [bodyArea, setBodyArea] = useState('');
  const [summary, setSummary] = useState('');
  const [mediaId, setMediaId] = useState('media-med-clinical-team');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const item = {
      id: `spec-${Date.now()}`,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: name.trim(),
      bodyArea: bodyArea.trim() || 'General Care',
      icon: 'stethoscope',
      mediaId,
      summary: summary.trim() || 'Speciality added via Admin CMS.',
      description: summary.trim() || 'Speciality managed via Admin CMS.',
      published: true,
    };
    updateCmsSection(
      (prev) => ({
        ...prev,
        medical: { ...prev.medical, specialities: [item, ...prev.medical.specialities] },
      }),
      { publish: true, auditAction: `Added speciality "${item.name}"` }
    );
    setName('');
    setBodyArea('');
    setSummary('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="adm-head">
        <div>
          <h1>Speciality Management</h1>
          <p>Organize clinical departments, body areas, and Media Library imagery.</p>
        </div>
      </div>

      <form className="adm-card" onSubmit={handleAdd}>
        <div className="adm-form-grid">
          <label>
            <span>Speciality Name *</span>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            <span>Body Area</span>
            <input value={bodyArea} onChange={(e) => setBodyArea(e.target.value)} />
          </label>
          <label>
            <span>Image (Media Library)</span>
            <select value={mediaId} onChange={(e) => setMediaId(e.target.value)}>
              {cms.mediaLibrary.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Summary</span>
            <input value={summary} onChange={(e) => setSummary(e.target.value)} />
          </label>
        </div>
        <button type="submit" className="adm-btn adm-btn--primary" style={{ marginTop: 12 }}>
          Add Speciality
        </button>
      </form>

      <div className="adm-card adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Speciality</th>
              <th>Body Area</th>
              <th>Summary</th>
            </tr>
          </thead>
          <tbody>
            {cms.medical.specialities.map((s) => (
              <tr key={s.id}>
                <td><strong>{s.name}</strong></td>
                <td>{s.bodyArea}</td>
                <td>{s.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function TreatmentsAdminPanel() {
  const { cms, updateCmsSection } = useCms();
  const [name, setName] = useState('');
  const [specialityId, setSpecialityId] = useState(cms.medical.specialities[0]?.id || '');
  const [shortInfo, setShortInfo] = useState('');
  const [mediaId, setMediaId] = useState('media-med-facility-suite');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const item = {
      id: `treat-${Date.now()}`,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      specialityId,
      mediaId,
      name: name.trim(),
      shortInfo: shortInfo.trim() || 'Treatment pathway configured via Admin CMS.',
      overview: shortInfo.trim() || 'Treatment pathway configured via Admin CMS.',
      typicalHospitalStay: 'Subject to hospital evaluation',
      recoveryConsiderations: 'Guided by treating clinician',
      hospitalIds: [cms.medical.hospitals[0]?.id].filter(Boolean),
      doctorIds: [],
      published: true,
      isSampleData: false,
    };
    updateCmsSection(
      (prev) => ({
        ...prev,
        medical: { ...prev.medical, treatments: [item, ...prev.medical.treatments] },
      }),
      { publish: true, auditAction: `Added treatment "${item.name}"` }
    );
    setName('');
    setShortInfo('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="adm-head">
        <div>
          <h1>Treatment Management</h1>
          <p>Manage treatment descriptions, imagery, speciality mapping, and associated hospitals.</p>
        </div>
      </div>

      <form className="adm-card" onSubmit={handleAdd}>
        <div className="adm-form-grid">
          <label>
            <span>Treatment Name *</span>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            <span>Speciality</span>
            <select value={specialityId} onChange={(e) => setSpecialityId(e.target.value)}>
              {cms.medical.specialities.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Image (Media Library)</span>
            <select value={mediaId} onChange={(e) => setMediaId(e.target.value)}>
              {cms.mediaLibrary.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Short Description</span>
            <input value={shortInfo} onChange={(e) => setShortInfo(e.target.value)} />
          </label>
        </div>
        <button type="submit" className="adm-btn adm-btn--primary" style={{ marginTop: 12 }}>
          Add Treatment
        </button>
      </form>

      <div className="adm-card adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Treatment</th>
              <th>Speciality</th>
              <th>Hospitals Linked</th>
            </tr>
          </thead>
          <tbody>
            {cms.medical.treatments.map((t) => {
              const spec = cms.medical.specialities.find((s) => s.id === t.specialityId);
              return (
                <tr key={t.id}>
                  <td><strong>{t.name}</strong></td>
                  <td>{spec?.name}</td>
                  <td>{t.hospitalIds.length}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function WaitingPeriodsAdminPanel() {
  const { cms, updateCmsSection } = useCms();
  const [hospitalId, setHospitalId] = useState(cms.medical.hospitals[0]?.id || '');
  const [treatmentId, setTreatmentId] = useState(cms.medical.treatments[0]?.id || '');
  const [estimatedWait, setEstimatedWait] = useState('');
  const [notes, setNotes] = useState('');

  const handleUpsert = (e) => {
    e.preventDefault();
    if (!hospitalId || !treatmentId || !estimatedWait.trim()) return;

    updateCmsSection(
      (prev) => {
        const existingIndex = prev.medical.waitingPeriods.findIndex(
          (w) => w.hospitalId === hospitalId && w.treatmentId === treatmentId
        );
        const record = {
          id: existingIndex >= 0 ? prev.medical.waitingPeriods[existingIndex].id : `wait-${Date.now()}`,
          hospitalId,
          treatmentId,
          estimatedWait: estimatedWait.trim(),
          notes:
            notes.trim() ||
            'Agency estimate only — actual date confirmed via hospital coordination.',
          updatedAt: new Date().toISOString().slice(0, 10),
          published: true,
        };

        const nextList = [...prev.medical.waitingPeriods];
        if (existingIndex >= 0) {
          nextList[existingIndex] = record;
        } else {
          nextList.unshift(record);
        }

        return {
          ...prev,
          medical: { ...prev.medical, waitingPeriods: nextList },
        };
      },
      { publish: true, auditAction: `Saved waiting period estimate (${hospitalId} + ${treatmentId})` }
    );
    setEstimatedWait('');
    setNotes('');
  };

  const removeWait = (id) => {
    updateCmsSection(
      (prev) => ({
        ...prev,
        medical: {
          ...prev.medical,
          waitingPeriods: prev.medical.waitingPeriods.filter((w) => w.id !== id),
        },
      }),
      { publish: true, auditAction: `Removed waiting period estimate ${id}` }
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="adm-head">
        <div>
          <h1>Estimated Waiting Period Management</h1>
          <p>
            Independently create, edit, or remove agency-published estimated waiting periods per
            Hospital + Treatment combination.
          </p>
        </div>
      </div>

      <form className="adm-card" onSubmit={handleUpsert}>
        <div className="adm-form-grid">
          <label>
            <span>Hospital *</span>
            <select value={hospitalId} onChange={(e) => setHospitalId(e.target.value)}>
              {cms.medical.hospitals.map((h) => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Treatment *</span>
            <select value={treatmentId} onChange={(e) => setTreatmentId(e.target.value)}>
              {cms.medical.treatments.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Estimated Waiting Period *</span>
            <input
              value={estimatedWait}
              onChange={(e) => setEstimatedWait(e.target.value)}
              placeholder="e.g. Estimated 4–6 business days"
              required
            />
          </label>
          <label>
            <span>Coordinator Note / Disclaimer</span>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Subject to specialist review..."
            />
          </label>
        </div>
        <button type="submit" className="adm-btn adm-btn--primary" style={{ marginTop: 12 }}>
          Save Waiting Estimate
        </button>
      </form>

      <div className="adm-card adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Hospital</th>
              <th>Treatment</th>
              <th>Agency Estimate</th>
              <th>Updated</th>
              <th>Remove</th>
            </tr>
          </thead>
          <tbody>
            {cms.medical.waitingPeriods.map((w) => {
              const hosp = cms.medical.hospitals.find((h) => h.id === w.hospitalId);
              const treat = cms.medical.treatments.find((t) => t.id === w.treatmentId);
              return (
                <tr key={w.id}>
                  <td>{hosp?.name || w.hospitalId}</td>
                  <td>{treat?.name || w.treatmentId}</td>
                  <td>
                    <strong>{w.estimatedWait}</strong>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{w.notes}</div>
                  </td>
                  <td>{w.updatedAt}</td>
                  <td>
                    <button
                      type="button"
                      className="adm-btn adm-btn--danger"
                      onClick={() => removeWait(w.id)}
                      aria-label="Delete waiting estimate"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
