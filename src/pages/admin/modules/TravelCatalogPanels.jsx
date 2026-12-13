import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useCms } from '@/context/CmsContext';

export function DestinationsAdminPanel() {
  const { cms, updateCmsSection } = useCms();
  const [city, setCity] = useState('');
  const [region, setRegion] = useState('');
  const [description, setDescription] = useState('');
  const [mediaId, setMediaId] = useState('media-travel-jaipur');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!city.trim()) return;
    const item = {
      id: `dest-${Date.now()}`,
      slug: city.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      city: city.trim(),
      region: region.trim() || 'India',
      highlight: 'Curated Destination',
      bestSeason: 'October – March',
      mediaId,
      description: description.trim() || 'Destination added via Admin CMS.',
      experiences: ['Private arrival transfer', 'Guided sightseeing'],
      published: true,
    };
    updateCmsSection(
      (prev) => ({
        ...prev,
        travel: { ...prev.travel, destinations: [item, ...prev.travel.destinations] },
        destinations: [item, ...prev.destinations],
      }),
      { publish: true, auditAction: `Added travel destination "${item.city}"` }
    );
    setCity('');
    setRegion('');
    setDescription('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="adm-head">
        <div>
          <h1>Destination Management</h1>
          <p>Manage Indian travel destinations, seasonal guides, and Media Library photos.</p>
        </div>
      </div>

      <form className="adm-card" onSubmit={handleAdd}>
        <div className="adm-form-grid">
          <label>
            <span>City / Destination *</span>
            <input value={city} onChange={(e) => setCity(e.target.value)} required />
          </label>
          <label>
            <span>Region</span>
            <input value={region} onChange={(e) => setRegion(e.target.value)} />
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
            <span>Description</span>
            <input value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
        </div>
        <button type="submit" className="adm-btn adm-btn--primary" style={{ marginTop: 12 }}>
          Add Destination
        </button>
      </form>

      <div className="adm-card adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>City</th>
              <th>Region</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {cms.travel.destinations.map((d) => (
              <tr key={d.id}>
                <td><strong>{d.city}</strong></td>
                <td>{d.region}</td>
                <td><span className="adm-pill adm-pill--green">{d.published ? 'Published' : 'Draft'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function HotelsAdminPanel() {
  const { cms, updateCmsSection } = useCms();
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [tier, setTier] = useState('4-Star / Boutique');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const item = {
      id: `hotel-${Date.now()}`,
      name: name.trim(),
      city: city.trim() || 'New Delhi',
      tier,
      mediaId: 'media-hotel-suite',
      description: 'Accommodation category managed via Admin CMS.',
      published: true,
    };
    updateCmsSection(
      (prev) => ({
        ...prev,
        travel: { ...prev.travel, hotels: [item, ...prev.travel.hotels] },
      }),
      { publish: true, auditAction: `Added hotel "${item.name}"` }
    );
    setName('');
    setCity('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="adm-head">
        <div>
          <h1>Hotel &amp; Accommodation Management</h1>
          <p>Manage vetted hotel options for leisure travelers and recovering patients.</p>
        </div>
      </div>

      <form className="adm-card" onSubmit={handleAdd}>
        <div className="adm-form-grid">
          <label>
            <span>Hotel / Category Name *</span>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            <span>City</span>
            <input value={city} onChange={(e) => setCity(e.target.value)} />
          </label>
          <label>
            <span>Tier</span>
            <input value={tier} onChange={(e) => setTier(e.target.value)} />
          </label>
        </div>
        <button type="submit" className="adm-btn adm-btn--primary" style={{ marginTop: 12 }}>
          Add Hotel Offering
        </button>
      </form>

      <div className="adm-card adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Property / Category</th>
              <th>City</th>
              <th>Tier</th>
            </tr>
          </thead>
          <tbody>
            {cms.travel.hotels.map((h) => (
              <tr key={h.id}>
                <td><strong>{h.name}</strong></td>
                <td>{h.city}</td>
                <td>{h.tier}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PackagesAdminPanel() {
  const { cms, updateCmsSection } = useCms();
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('5 Days / 4 Nights');
  const [indicativePrice, setIndicativePrice] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item = {
      id: `pkg-${Date.now()}`,
      slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: title.trim(),
      duration,
      indicativePrice: indicativePrice.trim() || 'Custom quote',
      mediaId: 'media-travel-jaipur',
      highlights: ['Airport transfers', 'Curated hotel options', 'Private sightseeing'],
      published: true,
    };
    updateCmsSection(
      (prev) => ({
        ...prev,
        travel: { ...prev.travel, travelPackages: [item, ...prev.travel.travelPackages] },
      }),
      { publish: true, auditAction: `Added travel package "${item.title}"` }
    );
    setTitle('');
    setIndicativePrice('');
  };

  const removePackage = (id) => {
    updateCmsSection(
      (prev) => ({
        ...prev,
        travel: {
          ...prev.travel,
          travelPackages: prev.travel.travelPackages.filter((p) => p.id !== id),
        },
      }),
      { publish: true, auditAction: `Removed travel package ${id}` }
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="adm-head">
        <div>
          <h1>Travel Package Management</h1>
          <p>Create, price, publish, or remove Only Travel Logistics packages.</p>
        </div>
      </div>

      <form className="adm-card" onSubmit={handleAdd}>
        <div className="adm-form-grid">
          <label>
            <span>Package Title *</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label>
            <span>Duration</span>
            <input value={duration} onChange={(e) => setDuration(e.target.value)} />
          </label>
          <label>
            <span>Indicative Pricing Label</span>
            <input value={indicativePrice} onChange={(e) => setIndicativePrice(e.target.value)} />
          </label>
        </div>
        <button type="submit" className="adm-btn adm-btn--primary" style={{ marginTop: 12 }}>
          Add Package
        </button>
      </form>

      <div className="adm-card adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Package</th>
              <th>Duration</th>
              <th>Pricing</th>
              <th>Remove</th>
            </tr>
          </thead>
          <tbody>
            {cms.travel.travelPackages.map((p) => (
              <tr key={p.id}>
                <td><strong>{p.title}</strong></td>
                <td>{p.duration}</td>
                <td>{p.indicativePrice}</td>
                <td>
                  <button type="button" className="adm-btn adm-btn--danger" onClick={() => removePackage(p.id)}>
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
