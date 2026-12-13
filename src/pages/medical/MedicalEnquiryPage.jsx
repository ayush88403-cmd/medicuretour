import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, CheckCircle2, Clock, Info, Lock, ShieldCheck, Upload } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { submitMedicalEnquiry } from '@/services/cmsService';
import MedicalLayout from '@/components/medical/MedicalLayout';
import SmartImage from '@/components/common/SmartImage';
import './MedicalEnquiryPage.scss';

const medicalEnquirySchema = z.object({
  patientName: z.string().min(2, 'Please enter patient full name'),
  email: z.string().email('Please enter a valid email address'),
  country: z.string().min(2, 'Please enter country of residence'),
  city: z.string().min(2, 'Please enter your city'),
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
  const { cms, resolveMedia, updateCmsSection, isRemoteConnected } = useCms();

  const enquiryHero = cms.medical.pageConfig.enquiryHero;
  const heroMedia = resolveMedia(enquiryHero.heroMediaId);

  const initialMode = searchParams.get('mode') === 'guided' ? 'guided' : 'known';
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
      city: '',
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
                country: `${values.city}, ${values.country}`,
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

      {/* Visually Rich Photographic Hero + Prominent Right-Side Medical Enquiry Form */}
      <section className="med-enq-hero">
        <div className="med-enq-hero__backdrop" aria-hidden="true">
          <SmartImage
            src={heroMedia.url}
            fallbackSrc={heroMedia.fallbackUrl}
            alt={heroMedia.alt}
            className="med-enq-hero__bg-img"
          />
          <div className="med-enq-hero__scrim" />
        </div>

        <div className="container med-enq-hero__grid">
          <div className="med-enq-hero__left">
            <span className="med-eyebrow">{enquiryHero.eyebrow}</span>
            <h1 className="med-enq-hero__title">{enquiryHero.title}</h1>
            <p className="med-enq-hero__subtitle">{enquiryHero.subtitle}</p>

            <div className="med-enq-hero__trust">
              <div className="med-enq-hero__trust-item">
                <ShieldCheck size={18} color="#1b8a82" />
                <span>Coordinated directly with hospital international desks</span>
              </div>
              <div className="med-enq-hero__trust-item">
                <Clock size={18} color="#0e5a9e" />
                <span>Transparent agency-published waiting estimates</span>
              </div>
              <div className="med-enq-hero__trust-item">
                <Lock size={18} color="#1b8a82" />
                <span>Reports routed strictly to private medical storage</span>
              </div>
            </div>

            <div className="med-enq-hero__steps-box">
              <h2>What Happens After You Submit</h2>
              <ol>
                <li>1. A care coordinator reviews your details and attached reports.</li>
                <li>2. We consult relevant hospitals for clinical feedback &amp; availability.</li>
                <li>3. You receive hospital and specialist options to review freely.</li>
                <li>4. Travel, visa letters, and stays are arranged once you confirm.</li>
              </ol>
            </div>
          </div>

          <div className="med-enq-hero__right">
            {submittedResult ? (
              <div className="med-card med-enquiry-success">
                <CheckCircle2 size={46} color="#1b8a82" />
                <h2>Medical Enquiry Received</h2>
                <p>
                  Reference ID: <strong>{submittedResult.refId}</strong>
                </p>
                <p>
                  Our coordination team will review your enquiry, liaise with relevant hospitals,
                  and share suitable options and availability for your decision.
                </p>
                {!isRemoteConnected && (
                  <p className="med-enquiry-note">
                    Preview note: Backend API (`VITE_API_BASE_URL`) is not connected yet, so this
                    submission appears in the local Admin CMS session preview without persistent
                    server storage.
                  </p>
                )}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                  <Link
                    to="/services/medical-travel-logistics"
                    className="med-btn med-btn--primary"
                  >
                    Return to Medical Overview
                  </Link>
                  <Link to="/admin/enquiries" className="med-btn med-btn--outline">
                    View in Admin CMS
                  </Link>
                </div>
              </div>
            ) : (
              <div className="med-card med-enquiry-card">
                <div className="med-enquiry-card__head">
                  <h2>{enquiryHero.formHeading}</h2>
                  <p>{enquiryHero.formSubheading}</p>
                </div>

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
                    Option 1: Know My Treatment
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
                    Option 2: Help Me Choose
                  </button>
                </div>

                <form
                  className="med-enquiry-form"
                  onSubmit={handleSubmit(onSubmit)}
                  noValidate
                >
                  <div className="med-enquiry-grid">
                    <div className="med-field">
                      <label htmlFor="patientName">Patient Name *</label>
                      <input
                        id="patientName"
                        type="text"
                        placeholder="Full name"
                        {...register('patientName')}
                      />
                      {errors.patientName && (
                        <span className="med-error">{errors.patientName.message}</span>
                      )}
                    </div>
                    <div className="med-field">
                      <label htmlFor="phone">Phone / WhatsApp *</label>
                      <input
                        id="phone"
                        type="tel"
                        placeholder="+44 / +971 / +254..."
                        {...register('phone')}
                      />
                      {errors.phone && (
                        <span className="med-error">{errors.phone.message}</span>
                      )}
                    </div>
                    <div className="med-field">
                      <label htmlFor="country">Country *</label>
                      <input
                        id="country"
                        type="text"
                        placeholder="Country of residence"
                        {...register('country')}
                      />
                      {errors.country && (
                        <span className="med-error">{errors.country.message}</span>
                      )}
                    </div>
                    <div className="med-field">
                      <label htmlFor="city">City *</label>
                      <input
                        id="city"
                        type="text"
                        placeholder="Your city"
                        {...register('city')}
                      />
                      {errors.city && <span className="med-error">{errors.city.message}</span>}
                    </div>
                  </div>

                  <div className="med-field">
                    <label htmlFor="email">Email Address *</label>
                    <input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      {...register('email')}
                    />
                    {errors.email && <span className="med-error">{errors.email.message}</span>}
                  </div>

                  {pathway === 'known' ? (
                    <div className="med-enquiry-subpanel">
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
                        <div className="med-wait-box" style={{ marginTop: 12 }}>
                          <div className="med-wait-box__label">
                            <Clock size={12} style={{ display: 'inline', marginRight: 4 }} />
                            Agency-Published Estimated Waiting Period
                          </div>
                          <div className="med-wait-box__value">{matchingWait.estimatedWait}</div>
                          <div className="med-wait-box__note">
                            {matchingWait.notes} Estimate only; not a guaranteed treatment date.
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="med-enquiry-subpanel">
                      <div className="med-enquiry-grid">
                        <div className="med-field">
                          <label htmlFor="bodyArea">Affected Body Area</label>
                          <input
                            id="bodyArea"
                            type="text"
                            placeholder="e.g. Heart, Knee, Spine"
                            {...register('bodyArea')}
                          />
                        </div>
                        <div className="med-field">
                          <label htmlFor="preferredLocation">Preferred City in India</label>
                          <input
                            id="preferredLocation"
                            type="text"
                            placeholder="New Delhi, Mumbai, Flexible..."
                            {...register('preferredLocation')}
                          />
                        </div>
                        <div className="med-field">
                          <label htmlFor="budgetRange">Approx. Budget (Optional)</label>
                          <input
                            id="budgetRange"
                            type="text"
                            placeholder="e.g. USD 5,000 – 10,000"
                            {...register('budgetRange')}
                          />
                        </div>
                        <div className="med-field">
                          <label htmlFor="specialityId">Suspected Speciality (Optional)</label>
                          <select id="specialityId" {...register('specialityId')}>
                            <option value="">Let coordinator advise</option>
                            {cms.medical.specialities.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="med-field">
                    <label htmlFor="problemSummary">Medical Problem / Treatment Details *</label>
                    <textarea
                      id="problemSummary"
                      rows={3}
                      placeholder="Describe symptoms, medical diagnosis, or desired consultation..."
                      {...register('problemSummary')}
                    />
                    {errors.problemSummary && (
                      <span className="med-error">{errors.problemSummary.message}</span>
                    )}
                  </div>

                  <div className="med-enquiry-grid">
                    <div className="med-field">
                      <label htmlFor="medicalHistory">Medical History (Optional)</label>
                      <input
                        id="medicalHistory"
                        type="text"
                        placeholder="Prior surgery, medications..."
                        {...register('medicalHistory')}
                      />
                    </div>
                    <div className="med-field">
                      <label htmlFor="travelNeeds">Travel &amp; Stay Support</label>
                      <input id="travelNeeds" type="text" {...register('travelNeeds')} />
                    </div>
                  </div>

                  <div className="med-upload-box">
                    <div className="med-upload-box__head">
                      <Lock size={15} color="#1b8a82" />
                      <strong>Attach Medical Reports / Scans (Optional)</strong>
                    </div>
                    <p>
                      Routed strictly to private medical storage—never added to public website
                      media.
                    </p>
                    <label className="med-upload-box__trigger">
                      <Upload size={15} />
                      <span>Upload PDF, JPG, PNG, or DICOM</span>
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

                  {errorMsg && <p className="med-error">{errorMsg}</p>}

                  <button
                    type="submit"
                    className="med-btn med-btn--primary"
                    style={{ width: '100%', padding: '13px 20px' }}
                    disabled={isSubmitting}
                  >
                    <span>{isSubmitting ? 'Submitting...' : enquiryHero.ctaLabel}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>

                  <p className="med-enquiry-disclaimer">
                    <Info size={14} />
                    <span>
                      Coordination service only — MedicureTour does not diagnose conditions or
                      guarantee clinical suitability.
                    </span>
                  </p>
                </form>
              </div>
            )}
          </div>
        </div>
      </section>
    </MedicalLayout>
  );
}
