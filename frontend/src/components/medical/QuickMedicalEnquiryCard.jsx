import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { submitMedicalEnquiry } from '@/services/cmsService';
import './QuickMedicalEnquiryCard.scss';

const quickEnquirySchema = z.object({
  patientName: z.string().min(2, 'Enter patient name'),
  country: z.string().min(2, 'Enter country'),
  city: z.string().min(2, 'Enter city'),
  phone: z.string().min(6, 'Enter valid phone / WhatsApp'),
  problemSummary: z.string().min(8, 'Describe your medical concern or treatment need'),
});

export default function QuickMedicalEnquiryCard({
  heading = 'Get a Personalised Treatment & Travel Plan',
  subheading = 'Share your details for a coordinator review.',
  ctaLabel = 'Request Coordinator Review',
}) {
  const { updateCmsSection, isRemoteConnected } = useCms();
  const [pathway, setPathway] = useState('guided');
  const [submittedRef, setSubmittedRef] = useState(null);
  const [submitErr, setSubmitErr] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(quickEnquirySchema),
    defaultValues: {
      patientName: '',
      country: '',
      city: '',
      phone: '',
      problemSummary: '',
    },
  });

  const onSubmit = async (values) => {
    setSubmitErr('');
    try {
      const fd = new FormData();
      Object.entries({
        ...values,
        pathway,
        email: 'callback-requested@medicuretour.local',
        preferredLocation: values.city,
      }).forEach(([k, v]) => fd.append(k, String(v)));

      const res = await submitMedicalEnquiry(fd);
      const refId = res.referenceId || `MED-${Date.now()}`;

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
                email: 'Phone / WhatsApp callback requested',
                phone: values.phone,
                specialityId: '',
                hospitalId: '',
                doctorId: '',
                treatmentId: '',
                preferredLocation: values.city,
                budgetRange: 'To be discussed',
                problemSummary: values.problemSummary,
                hasPrivateDocuments: false,
                privateDocumentNote: 'Initial quick enquiry',
                status: 'New Enquiry — Pending Coordinator Review',
                createdAt: new Date().toISOString().slice(0, 10),
                isSampleData: !isRemoteConnected,
              },
              ...(prev.admin.sampleMedicalEnquiries || []),
            ],
          },
        }),
        { publish: true, auditAction: `Logged quick medical enquiry ${refId}` }
      );

      setSubmittedRef(refId);
      reset();
    } catch (err) {
      setSubmitErr(err.message || 'Unable to log enquiry.');
    }
  };

  return (
    <div className="quick-med-card">
      {submittedRef ? (
        <div className="quick-med-card__success">
          <CheckCircle2 size={38} color="#1b8a82" />
          <h3>Enquiry Logged ({submittedRef})</h3>
          <p>
            Our medical coordination desk will review your request and follow up with suitable
            hospital and specialist options.
          </p>
          {!isRemoteConnected && (
            <span className="quick-med-card__preview-note">
              Preview Mode: Visible in Admin CMS session; connect backend API for persistent DB
              storage.
            </span>
          )}
          <div className="quick-med-card__success-actions">
            <button
              type="button"
              className="med-btn med-btn--outline"
              onClick={() => setSubmittedRef(null)}
            >
              New Enquiry
            </button>
            <Link to="/medical/enquiry?mode=guided" className="med-btn med-btn--primary">
              Attach Medical Reports
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="quick-med-card__header">
            <h3>{heading}</h3>
            <p>{subheading}</p>
          </div>

          <div className="quick-med-card__pills" role="group" aria-label="Enquiry mode">
            <button
              type="button"
              className={pathway === 'guided' ? 'is-active' : ''}
              onClick={() => setPathway('guided')}
            >
              Need Hospital Guidance
            </button>
            <button
              type="button"
              className={pathway === 'known' ? 'is-active' : ''}
              onClick={() => setPathway('known')}
            >
              Know My Treatment
            </button>
          </div>

          <form className="quick-med-card__form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="quick-med-card__field">
              <label htmlFor="qm-name">Patient Name *</label>
              <input
                id="qm-name"
                type="text"
                placeholder="Full name"
                {...register('patientName')}
              />
              {errors.patientName && <span>{errors.patientName.message}</span>}
            </div>

            <div className="quick-med-card__row">
              <div className="quick-med-card__field">
                <label htmlFor="qm-country">Country *</label>
                <input
                  id="qm-country"
                  type="text"
                  placeholder="e.g. Kenya, UAE, UK"
                  {...register('country')}
                />
                {errors.country && <span>{errors.country.message}</span>}
              </div>
              <div className="quick-med-card__field">
                <label htmlFor="qm-city">City *</label>
                <input
                  id="qm-city"
                  type="text"
                  placeholder="Your city"
                  {...register('city')}
                />
                {errors.city && <span>{errors.city.message}</span>}
              </div>
            </div>

            <div className="quick-med-card__field">
              <label htmlFor="qm-phone">Phone / WhatsApp Number *</label>
              <input
                id="qm-phone"
                type="tel"
                placeholder="+1 / +44 / +971..."
                {...register('phone')}
              />
              {errors.phone && <span>{errors.phone.message}</span>}
            </div>

            <div className="quick-med-card__field">
              <label htmlFor="qm-problem">Medical Problem or Treatment Needed *</label>
              <textarea
                id="qm-problem"
                rows={3}
                placeholder="Briefly describe symptoms, diagnosis, or desired treatment..."
                {...register('problemSummary')}
              />
              {errors.problemSummary && <span>{errors.problemSummary.message}</span>}
            </div>

            {submitErr && <p className="quick-med-card__err">{submitErr}</p>}

            <button
              type="submit"
              className="med-btn med-btn--primary quick-med-card__submit"
              disabled={isSubmitting}
            >
              <span>{isSubmitting ? 'Submitting...' : ctaLabel}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>

            <div className="quick-med-card__footer">
              <Info size={13} aria-hidden="true" />
              <span>
                Need to upload scans or select a specific hospital?{' '}
                <Link to={`/medical/enquiry?mode=${pathway}`}>Open full enquiry form</Link>
              </span>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
