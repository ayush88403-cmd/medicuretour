import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, CheckCircle2, Clock, Info, Lock, ShieldCheck } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { submitMedicalEnquiry } from '@/services/cmsService';
import { medicalEnquirySchema } from '@/utils/formSchemas';
import MedicalLayout from '@/layouts/MedicalLayout';
import SmartImage from '@/components/common/SmartImage';
import './MedicalEnquiryPage.scss';

export default function MedicalEnquiryPage() {
  const [searchParams] = useSearchParams();
  const { cms, resolveMedia } = useCms();

  const enquiryHero = cms.medical.pageConfig.enquiryHero;
  const heroMedia = resolveMedia(enquiryHero.heroMediaId);

  const initialMode = searchParams.get('mode') === 'guided' ? 'guided' : 'known';
  const [pathway, setPathway] = useState(initialMode);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const {
    register,
    handleSubmit,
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
      bodyArea: '',
      preferredLocation: 'Flexible (Recommended NABH-Accredited Medical Hubs)',
      budgetRange: '',
      problemSummary: '',
      travelNeeds: 'Airport pickup, near-hospital hotel & hospital transfers',
      botcheck: false,
    },
  });

  useEffect(() => {
    const mode = searchParams.get('mode');
    if (mode === 'guided') setPathway('guided');
    ['specialityId', 'treatmentId'].forEach((k) => {
      const val = searchParams.get(k);
      if (val) setValue(k, val);
    });
  }, [searchParams, setValue]);

  const onSubmit = async (values) => {
    setErrorMsg('');
    try {
      const response = await submitMedicalEnquiry({ ...values, pathway });
      setSubmittedResult({ refId: response.referenceId });
    } catch (err) {
      setErrorMsg(err.message || 'Could not deliver medical enquiry.');
    }
  };

  return (
    <MedicalLayout>
      <Helmet>
        <title>Medical Facilitation Enquiry | {cms.brand.name}</title>
        <meta
          name="description"
          content="Submit a basic medical tourism facilitation enquiry. Do not submit sensitive medical reports here; our coordinators arrange secure report sharing separately."
        />
      </Helmet>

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
                <span>Facilitating access to suitable NABH-accredited hospitals (subject to verification)</span>
              </div>
              <div className="med-enq-hero__trust-item">
                <Clock size={18} color="#0e5a9e" />
                <span>Target 48-hour quotation after specialist team review &amp; required records</span>
              </div>
              <div className="med-enq-hero__trust-item">
                <Lock size={18} color="#1b8a82" />
                <span>Medical reports shared later via a separate secure channel—never over basic email forms</span>
              </div>
            </div>

            <div className="med-enq-hero__steps-box">
              <h2>What Happens After You Submit</h2>
              <ol>
                <li>1. Your basic enquiry reaches our coordination desk via Web3Forms.</li>
                <li>2. A facilitator contacts you via WhatsApp, email, or phone.</li>
                <li>3. We arrange a separate secure channel to collect required medical reports.</li>
                <li>4. Our specialist doctor team evaluates your case targeting a quote within 48 hours.</li>
              </ol>
            </div>
          </div>

          <div className="med-enq-hero__right">
            {submittedResult ? (
              <div className="med-card med-enquiry-success">
                <CheckCircle2 size={46} color="#1b8a82" />
                <h2>Basic Enquiry Received</h2>
                <p>
                  Reference ID: <strong>{submittedResult.refId}</strong>
                </p>
                <p>
                  Our coordination team has received your enquiry and will reach out via WhatsApp,
                  email, or phone to arrange a separate secure channel for any medical reports.
                </p>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                  <Link
                    to="/services/medical-travel-logistics"
                    className="med-btn med-btn--primary"
                  >
                    Return to Medical Overview
                  </Link>
                  <Link to="/medical/process" className="med-btn med-btn--outline">
                    View 48h Assessment Process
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
                    Option 1: Know My Speciality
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
                    Option 2: Specialist Team Help
                  </button>
                </div>

                <form
                  className="med-enquiry-form"
                  onSubmit={handleSubmit(onSubmit)}
                  noValidate
                >
                  <input
                    type="checkbox"
                    tabIndex={-1}
                    autoComplete="off"
                    className="sr-only-honeypot"
                    aria-hidden="true"
                    {...register('botcheck')}
                  />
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
                          <label htmlFor="specialityId">Speciality Interest</label>
                          <select id="specialityId" {...register('specialityId')}>
                            <option value="">Select speciality (optional)</option>
                            {cms.medical.specialities.map((s) => (
                              <option key={s.id} value={s.name}>
                                {s.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="med-field">
                          <label htmlFor="treatmentId">Treatment / Evaluation Pathway</label>
                          <select id="treatmentId" {...register('treatmentId')}>
                            <option value="">Select treatment (optional)</option>
                            {cms.medical.treatments.map((t) => (
                              <option key={t.id} value={t.name}>
                                {t.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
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
                            <option value="">Let specialist team advise</option>
                            {cms.medical.specialities.map((s) => (
                              <option key={s.id} value={s.name}>
                                {s.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="med-field">
                    <label htmlFor="problemSummary">General Treatment Interest / Overview *</label>
                    <textarea
                      id="problemSummary"
                      rows={3}
                      placeholder="Briefly share your preferred medical speciality, treatment interest, or travel timeline..."
                      {...register('problemSummary')}
                    />
                    {errors.problemSummary && (
                      <span className="med-error">{errors.problemSummary.message}</span>
                    )}
                  </div>

                  <div className="med-field">
                    <label htmlFor="travelNeeds">Travel &amp; Stay Preferences</label>
                    <input id="travelNeeds" type="text" {...register('travelNeeds')} />
                  </div>

                  <div className="med-upload-box">
                    <div className="med-upload-box__head">
                      <Lock size={15} color="#1b8a82" />
                      <strong>Sensitive Medical Information Privacy Warning</strong>
                    </div>
                    <p>
                      Do not submit medical reports, prescriptions, identity documents or sensitive
                      medical information through this form. Our team will contact you via
                      WhatsApp, email, or phone to arrange a separate secure channel if records are
                      needed for specialist assessment.
                    </p>
                  </div>

                  {errorMsg && <p className="med-error">{errorMsg}</p>}

                  <button
                    type="submit"
                    className="med-btn med-btn--primary"
                    style={{ width: '100%', padding: '13px 20px' }}
                    disabled={isSubmitting}
                  >
                    <span>{isSubmitting ? 'Delivering...' : enquiryHero.ctaLabel}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>

                  <p className="med-enquiry-disclaimer">
                    <Info size={14} />
                    <span>
                      MedicureTour is a medical tourism facilitator—not a hospital or doctor—and
                      does not diagnose conditions or guarantee clinical outcomes.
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
