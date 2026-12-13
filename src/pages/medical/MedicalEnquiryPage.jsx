import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Clock, Info, Lock, Upload } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { submitMedicalEnquiry } from '@/services/cmsService';
import MedicalLayout from '@/components/medical/MedicalLayout';
import './MedicalEnquiryPage.scss';

const medicalEnquirySchema = z.object({
  patientName: z.string().min(2, 'Please enter patient full name'),
  email: z.string().email('Please enter a valid email address'),
  country: z.string().min(2, 'Please enter country of residence'),
  phone: z.string().min(6, 'Please enter a valid phone or WhatsApp number'),
  specialityId: z.string().optional(),
  treatmentId: z.string().optional(),
  hospitalId: z.string().optional(),
  doctorId: z.string().optional(),
  bodyArea: z.string().optional(),
  preferredLocation: z.string().optional(),
  budgetRange: z.string().optional(),
  problemSummary: z.string().min(10, 'Please briefly describe the treatment need or medical concern'),
  medicalHistory: z.string().optional(),
  travelNeeds: z.string().optional(),
});

export default function MedicalEnquiryPage() {
  const [searchParams] = useSearchParams();
  const { cms, updateCmsSection, isRemoteConnected } = useCms();

  const initialMode =
    searchParams.get('mode') === 'guided' ? 'guided' : 'known';
  const [pathway, setPathway] = useState(initialMode);
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(medicalEnquirySchema),
    defaultValues: {
      patientName: '',
      email: '',
      country: '',
      phone: '',
      specialityId: searchParams.get('specialityId') || '',
      treatmentId: searchParams.get('treatmentId') || '',
      hospitalId: searchParams.get('hospitalId') || '',
      doctorId: searchParams.get('doctorId') || '',
      bodyArea: '',
      preferredLocation: 'Any major Indian medical hub',
      budgetRange: '',
      problemSummary: '',
      medicalHistory: '',
      travelNeeds: 'Airport pickup, near-hospital hotel & hospital transfers',
    },
  });

  useEffect(() => {
    const mode = searchParams.get('mode');
    if (mode === 'guided') setPathway('guided');
    const keys = ['specialityId', 'treatmentId', 'hospitalId', 'doctorId'];
    keys.forEach((k) => {
      const val = searchParams.get(k);
      if (val) setValue(k, val);
    });
  }, [searchParams, setValue]);

  const selectedHospitalId = watch('hospitalId');
  const selectedTreatmentId = watch('treatmentId');

  const matchingWait = cms.medical.waitingPeriods.find(
    (w) =>
      w.hospitalId === selectedHospitalId &&
      w.treatmentId === selectedTreatmentId &&
      w.published
  );

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    setAttachedFiles(files);
  };

  const onSubmit = async (values) => {
    setErrorMsg('');
    try {
      const formData = new FormData();
      Object.entries({ ...values, pathway }).forEach(([k, v]) => {
        if (v !== undefined && v !== null) formData.append(k, String(v));
      });
      attachedFiles.forEach((file) => formData.append('medicalDocuments', file));

      const response = await submitMedicalEnquiry(formData);
      const refId = response.referenceId || `MED-${Date.now()}`;

      updateCmsSection(
        (prev) => ({
          ...prev,
          admin: {
            ...prev.admin,
            sampleMedicalEnquiries: [
              {
                id: refId,
                pathway,
                patientName: values.patientName,
                country: values.country,
                email: values.email,
                phone: values.phone,
                specialityId: values.specialityId || '',
                hospitalId: values.hospitalId || '',
                doctorId: values.doctorId || '',
                treatmentId: values.treatmentId || '',
                preferredLocation: values.preferredLocation || '',
                budgetRange: values.budgetRange || '',
                problemSummary: values.problemSummary,
                hasPrivateDocuments: attachedFiles.length > 0,
                privateDocumentNote:
                  attachedFiles.length > 0
                    ? `${attachedFiles.length} document(s) staged for private medical storage`
                    : 'No documents attached',
                status: 'New Enquiry — Pending Coordinator Review',
                createdAt: new Date().toISOString().slice(0, 10),
                isSampleData: !isRemoteConnected,
              },
              ...(prev.admin.sampleMedicalEnquiries || []),
            ],
          },
        }),
        { publish: true, auditAction: `Logged medical enquiry ${refId}` }
      );

      setSubmittedResult({ refId, mode: response.mode });
    } catch (err) {
      setErrorMsg(err.message || 'Could not submit medical enquiry.');
    }
  };

  return (
    <MedicalLayout>
      <Helmet>
        <title>Medical Enquiry | {cms.brand.name}</title>
      </Helmet>

      <section className="med-section med-section--soft">
        <div className="container">
          <span className="med-eyebrow">PATIENT COORDINATION DESK</span>
          <h1 className="med-title">Submit a Medical &amp; Travel Enquiry</h1>
          <p className="med-subtitle">
            Choose whether you already have a target treatment/hospital or want our coordination
            team to help identify suitable options.
          </p>

          <div className="med-enquiry-switch" role="tablist" aria-label="Enquiry pathway">
            <button
              type="button"
              role="tab"
              aria-selected={pathway === 'known'}
              className={`med-enquiry-switch__btn ${
                pathway === 'known' ? 'med-enquiry-switch__btn--active' : ''
              }`}
              onClick={() => setPathway('known')}
            >
              Option 1: I Know What Treatment I Need
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={pathway === 'guided'}
              className={`med-enquiry-switch__btn ${
                pathway === 'guided' ? 'med-enquiry-switch__btn--active' : ''
              }`}
              onClick={() => setPathway('guided')}
            >
              Option 2: Help Me Find a Hospital or Doctor
            </button>
          </div>
        </div>
      </section>

      <section className="med-section">
        <div className="container med-enquiry-layout">
          {submittedResult ? (
            <div className="med-card med-enquiry-success">
              <CheckCircle2 size={44} color="#1b8a82" />
              <h2>Medical Enquiry Received</h2>
              <p>
                Reference ID: <strong>{submittedResult.refId}</strong>
              </p>
              <p>
                Our coordination team will review your information, liaise with relevant partner
                hospitals, and share potential options and confirmed availability for your decision.
              </p>
              {!isRemoteConnected && (
                <p className="med-enquiry-note">
                  Preview note: Backend API (`VITE_API_BASE_URL`) is not connected yet, so this
                  submission is visible in the local Admin CMS session preview without persistent
                  server storage.
                </p>
              )}
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
                <Link to="/services/medical-travel-logistics" className="med-btn med-btn--primary">
                  Return to Medical Overview
                </Link>
                <Link to="/admin/enquiries" className="med-btn med-btn--outline">
                  View in Admin CMS Preview
                </Link>
              </div>
            </div>
          ) : (
            <form className="med-card med-enquiry-form" onSubmit={handleSubmit(onSubmit)} noValidate>
              {pathway === 'known' ? (
                <div className="med-enquiry-block">
                  <h2>Selected Clinical Preferences</h2>
                  <div className="med-enquiry-grid">
                    <div className="med-field">
                      <label htmlFor="specialityId">Speciality</label>
                      <select id="specialityId" {...register('specialityId')}>
                        <option value="">Select speciality (optional)</option>
                        {cms.medical.specialities.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="med-field">
                      <label htmlFor="treatmentId">Treatment / Evaluation</label>
                      <select id="treatmentId" {...register('treatmentId')}>
                        <option value="">Select treatment (optional)</option>
                        {cms.medical.treatments.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="med-field">
                      <label htmlFor="hospitalId">Preferred Hospital</label>
                      <select id="hospitalId" {...register('hospitalId')}>
                        <option value="">Select hospital (optional)</option>
                        {cms.medical.hospitals.map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="med-field">
                      <label htmlFor="doctorId">Preferred Doctor</label>
                      <select id="doctorId" {...register('doctorId')}>
                        <option value="">Select specialist (optional)</option>
                        {cms.medical.doctors.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {matchingWait && (
                    <div className="med-wait-box" style={{ marginTop: 14 }}>
                      <div className="med-wait-box__label">
                        <Clock size={12} style={{ display: 'inline', marginRight: 4 }} />
                        Agency-Published Estimated Waiting Period for Selection
                      </div>
                      <div className="med-wait-box__value">{matchingWait.estimatedWait}</div>
                      <div className="med-wait-box__note">
                        {matchingWait.notes} This is an agency estimate, not a guaranteed booking
                        date.
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="med-enquiry-block">
                  <h2>Tell Us About Your Medical Need</h2>
                  <div className="med-enquiry-grid">
                    <div className="med-field">
                      <label htmlFor="bodyArea">Affected Body Area / Concern</label>
                      <input
                        id="bodyArea"
                        type="text"
                        placeholder="e.g. Chest / Heart, Right Knee, Lower Spine"
                        {...register('bodyArea')}
                      />
                    </div>
                    <div className="med-field">
                      <label htmlFor="specialityId">Known Speciality (if any)</label>
                      <select id="specialityId" {...register('specialityId')}>
                        <option value="">Not sure — let coordinator advise</option>
                        {cms.medical.specialities.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="med-field">
                      <label htmlFor="preferredLocation">Preferred City in India</label>
                      <input
                        id="preferredLocation"
                        type="text"
                        placeholder="e.g. New Delhi, Mumbai, Bengaluru, Flexible"
                        {...register('preferredLocation')}
                      />
                    </div>
                    <div className="med-field">
                      <label htmlFor="budgetRange">Approximate Budget (Optional)</label>
                      <input
                        id="budgetRange"
                        type="text"
                        placeholder="e.g. USD 5,000 – 10,000 / Flexible"
                        {...register('budgetRange')}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="med-enquiry-block">
                <h2>Condition Details &amp; Private Medical Reports</h2>
                <div className="med-field">
                  <label htmlFor="problemSummary">
                    Medical Condition, Diagnosis, or Treatment Request *
                  </label>
                  <textarea
                    id="problemSummary"
                    rows={4}
                    placeholder="Describe your condition, current symptoms, or the clinical consultation you are seeking..."
                    {...register('problemSummary')}
                  />
                  {errors.problemSummary && (
                    <span className="med-error">{errors.problemSummary.message}</span>
                  )}
                </div>

                <div className="med-field" style={{ marginTop: 12 }}>
                  <label htmlFor="medicalHistory">
                    Relevant Medical History or Prior Procedures (Optional)
                  </label>
                  <textarea
                    id="medicalHistory"
                    rows={2}
                    placeholder="Medications, allergies, previous surgeries, or mobility needs..."
                    {...register('medicalHistory')}
                  />
                </div>

                <div className="med-upload-box">
                  <div className="med-upload-box__head">
                    <Lock size={16} color="#1b8a82" />
                    <strong>Upload Medical Reports, Scans &amp; Prescriptions (Optional)</strong>
                  </div>
                  <p>
                    Sensitive documents are handled exclusively via private encrypted medical
                    storage—never placed in the public website Media Library.
                  </p>
                  <label className="med-upload-box__trigger">
                    <Upload size={16} />
                    <span>Select PDF, JPEG, PNG, or DICOM files</span>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png,.dcm"
                      onChange={handleFileChange}
                    />
                  </label>
                  {attachedFiles.length > 0 && (
                    <ul className="med-upload-box__files">
                      {attachedFiles.map((f) => (
                        <li key={f.name}>
                          {f.name} ({Math.round(f.size / 1024)} KB)
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="med-enquiry-block">
                <h2>Travel Assistance &amp; Contact Information</h2>
                <div className="med-field" style={{ marginBottom: 14 }}>
                  <label htmlFor="travelNeeds">Connected Travel &amp; Stay Preferences</label>
                  <input
                    id="travelNeeds"
                    type="text"
                    placeholder="Airport pickup, near-hospital hotel, companion stay, wheelchair vehicle..."
                    {...register('travelNeeds')}
                  />
                </div>

                <div className="med-enquiry-grid">
                  <div className="med-field">
                    <label htmlFor="patientName">Patient / Companion Name *</label>
                    <input id="patientName" type="text" {...register('patientName')} />
                    {errors.patientName && (
                      <span className="med-error">{errors.patientName.message}</span>
                    )}
                  </div>
                  <div className="med-field">
                    <label htmlFor="email">Email Address *</label>
                    <input id="email" type="email" {...register('email')} />
                    {errors.email && <span className="med-error">{errors.email.message}</span>}
                  </div>
                  <div className="med-field">
                    <label htmlFor="country">Country of Residence *</label>
                    <input id="country" type="text" {...register('country')} />
                    {errors.country && <span className="med-error">{errors.country.message}</span>}
                  </div>
                  <div className="med-field">
                    <label htmlFor="phone">Phone / WhatsApp *</label>
                    <input id="phone" type="tel" {...register('phone')} />
                    {errors.phone && <span className="med-error">{errors.phone.message}</span>}
                  </div>
                </div>
              </div>

              {errorMsg && <p className="med-error">{errorMsg}</p>}

              <div className="med-enquiry-footer">
                <p className="med-enquiry-disclaimer">
                  <Info size={15} />
                  <span>
                    MedicureTour is a patient coordination and travel logistics service—not an
                    automated medical diagnosis tool. Suitability and final treatment dates are
                    confirmed directly with accredited hospitals after review.
                  </span>
                </p>
                <button type="submit" className="med-btn med-btn--primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : 'Submit Medical Enquiry'}
                </button>
              </div>
            </form>
          )}

          <aside className="med-enquiry-aside">
            <div className="med-card" style={{ padding: 22 }}>
              <span className="med-eyebrow">WHAT HAPPENS NEXT</span>
              <h3 style={{ fontSize: '1.1rem', marginBottom: 12 }}>
                From Enquiry to Confirmed Care
              </h3>
              <ol className="med-aside-steps">
                <li>1. Coordinator reviews your clinical details &amp; preferences.</li>
                <li>2. Agency contacts relevant hospitals for clinical opinion &amp; availability.</li>
                <li>3. You receive hospital &amp; doctor options to evaluate at your own pace.</li>
                <li>4. Only after you decide to proceed are travel &amp; payment steps initiated.</li>
              </ol>
            </div>
          </aside>
        </div>
      </section>
    </MedicalLayout>
  );
}
