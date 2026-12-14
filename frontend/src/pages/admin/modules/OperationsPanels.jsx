import { useState } from 'react';
import { Lock } from 'lucide-react';
import { useCms } from '@/context/CmsContext';

export function MedicalEnquiriesPanel() {
  const { cms, updateCmsSection } = useCms();

  const updateStatus = (id, status) => {
    updateCmsSection(
      (prev) => ({
        ...prev,
        admin: {
          ...prev.admin,
          sampleMedicalEnquiries: prev.admin.sampleMedicalEnquiries.map((e) =>
            e.id === id ? { ...e, status } : e
          ),
        },
      }),
      { publish: true, auditAction: `Updated medical enquiry ${id} status to "${status}"` }
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="adm-head">
        <div>
          <h1>Medical Enquiries</h1>
          <p>
            Review Pathway 1 &amp; Pathway 2 submissions. Patient medical reports remain in private
            storage, separate from the public Media Library.
          </p>
        </div>
      </div>

      <div className="adm-card adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Ref ID</th>
              <th>Patient &amp; Country</th>
              <th>Pathway &amp; Summary</th>
              <th>Private Docs</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {cms.admin.sampleMedicalEnquiries.map((enq) => (
              <tr key={enq.id}>
                <td><strong>{enq.id}</strong></td>
                <td>
                  {enq.patientName}
                  <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{enq.country} · {enq.email}</div>
                </td>
                <td>
                  <span className="adm-pill">{enq.pathway === 'guided' ? 'Option 2: Guided' : 'Option 1: Direct'}</span>
                  <div style={{ marginTop: 4 }}>{enq.problemSummary}</div>
                </td>
                <td>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.76rem', color: '#0f766e' }}>
                    <Lock size={12} /> {enq.privateDocumentNote}
                  </span>
                </td>
                <td>
                  <select
                    value={enq.status}
                    onChange={(e) => updateStatus(enq.id, e.target.value)}
                    style={{ padding: '6px 8px', borderRadius: 6, border: '1px solid #cbd5e1' }}
                  >
                    <option>Under Coordinator Review</option>
                    <option>New Enquiry — Pending Coordinator Review</option>
                    <option>Hospital Options Shared With Patient</option>
                    <option>Availability Confirmed</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function TravelEnquiriesPanel() {
  const { cms, updateCmsSection } = useCms();

  const updateStatus = (id, status) => {
    updateCmsSection(
      (prev) => ({
        ...prev,
        admin: {
          ...prev.admin,
          sampleTravelEnquiries: prev.admin.sampleTravelEnquiries.map((e) =>
            e.id === id ? { ...e, status } : e
          ),
        },
      }),
      { publish: true, auditAction: `Updated travel enquiry ${id} status to "${status}"` }
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="adm-head">
        <div>
          <h1>Travel Enquiries</h1>
          <p>Review Only Travel Logistics trip requests and manage proposal stages.</p>
        </div>
      </div>

      <div className="adm-card adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Ref ID</th>
              <th>Traveler</th>
              <th>Destination &amp; Dates</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {cms.admin.sampleTravelEnquiries.map((enq) => (
              <tr key={enq.id}>
                <td><strong>{enq.id}</strong></td>
                <td>{enq.travelerName} ({enq.travelersCount} pax)</td>
                <td>
                  {enq.destination}
                  <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                    {enq.arrivalDate} → {enq.departureDate} · {enq.accommodationPreference}
                  </div>
                </td>
                <td>
                  <select
                    value={enq.status}
                    onChange={(e) => updateStatus(enq.id, e.target.value)}
                    style={{ padding: '6px 8px', borderRadius: 6, border: '1px solid #cbd5e1' }}
                  >
                    <option>Proposal Pending</option>
                    <option>Itinerary Sent</option>
                    <option>Confirmed</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PatientsPanel() {
  const { cms } = useCms();
  return (
    <div className="adm-card">
      <div className="adm-head">
        <div>
          <h1>Patient &amp; Customer Directory</h1>
          <p>Consolidated contact records derived from medical and travel enquiries.</p>
        </div>
      </div>
      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Track</th>
              <th>Email</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {cms.admin.sampleMedicalEnquiries.map((m) => (
              <tr key={m.id}>
                <td><strong>{m.patientName}</strong></td>
                <td>Medical + Travel</td>
                <td>{m.email}</td>
                <td>{m.status}</td>
              </tr>
            ))}
            {cms.admin.sampleTravelEnquiries.map((t) => (
              <tr key={t.id}>
                <td><strong>{t.travelerName}</strong></td>
                <td>Only Travel</td>
                <td>{t.email}</td>
                <td>{t.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function BookingsPanel() {
  const { cms } = useCms();
  return (
    <div className="adm-card">
      <div className="adm-head">
        <div>
          <h1>Booking Workflow Management</h1>
          <p>
            Medical bookings require coordinator confirmation with the hospital before payment is
            requested.
          </p>
        </div>
      </div>
      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Client</th>
              <th>Track</th>
              <th>Workflow Stage</th>
              <th>Payment Status</th>
            </tr>
          </thead>
          <tbody>
            {cms.admin.sampleBookings.map((b) => (
              <tr key={b.id}>
                <td><strong>{b.id}</strong></td>
                <td>{b.clientName}</td>
                <td>{b.track}</td>
                <td><span className="adm-pill adm-pill--amber">{b.stage}</span></td>
                <td>{b.paymentStatus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PaymentsPanel() {
  const { cms, updateCmsSection } = useCms();
  const [advancePct, setAdvancePct] = useState(cms.admin.paymentConfig.defaultAdvancePercentage);
  const [policy, setPolicy] = useState(cms.admin.paymentConfig.refundPolicySummary);

  const handleSave = (e) => {
    e.preventDefault();
    updateCmsSection(
      (prev) => ({
        ...prev,
        admin: {
          ...prev.admin,
          paymentConfig: {
            ...prev.admin.paymentConfig,
            defaultAdvancePercentage: Number(advancePct),
            refundPolicySummary: policy,
          },
        },
      }),
      { publish: true, auditAction: `Updated payment configuration (Advance ${advancePct}%)` }
    );
  };

  return (
    <form className="adm-card" onSubmit={handleSave}>
      <div className="adm-head">
        <div>
          <h1>Payment Terms &amp; Milestone Configuration</h1>
          <p>
            All gateway charges and webhook verifications execute strictly on the Node.js/Express
            backend—never client-side.
          </p>
        </div>
      </div>

      <div className="adm-form-grid">
        <label>
          <span>Configurable Advance Percentage (%)</span>
          <input
            type="number"
            min={5}
            max={100}
            value={advancePct}
            onChange={(e) => setAdvancePct(e.target.value)}
          />
        </label>
        <label>
          <span>Supported Milestones</span>
          <input value={cms.admin.paymentConfig.supportedMilestones.join(', ')} readOnly />
        </label>
      </div>

      <div className="adm-form-grid" style={{ marginTop: 12 }}>
        <label>
          <span>Refund &amp; Confirmation Policy</span>
          <textarea rows={3} value={policy} onChange={(e) => setPolicy(e.target.value)} />
        </label>
      </div>

      <button type="submit" className="adm-btn adm-btn--primary" style={{ marginTop: 14 }}>
        Save Payment Terms
      </button>
    </form>
  );
}

export function UsersAdminPanel() {
  const { cms } = useCms();
  return (
    <div className="adm-card">
      <div className="adm-head">
        <div>
          <h1>Users &amp; Role-Based Access Control (RBAC)</h1>
          <p>Roles enforced server-side via JWT + role middleware in Express.</p>
        </div>
      </div>
      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {cms.admin.sampleUsers.map((u) => (
              <tr key={u.id}>
                <td><strong>{u.name}</strong></td>
                <td>{u.email}</td>
                <td><span className="adm-pill">{u.role}</span></td>
                <td><span className="adm-pill adm-pill--green">{u.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
