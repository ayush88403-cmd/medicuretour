import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, CheckCircle2, Info, Lock } from 'lucide-react';
import { submitMedicalEnquiry } from '@/services/cmsService';
import { quickMedicalEnquirySchema } from '@/utils/formSchemas';
import './QuickMedicalEnquiryCard.scss';

export default function QuickMedicalEnquiryCard({
  heading = 'Get a Personalised Treatment & Travel Plan',
  subheading = 'Share your details for a coordinator review.',
  ctaLabel = 'Request Coordinator Review',
}) {
  const [pathway, setPathway] = useState('guided');
  const [submittedRef, setSubmittedRef] = useState(null);
  const [submitErr, setSubmitErr] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(quickMedicalEnquirySchema),
    defaultValues: {
      patientName: '',
      email: '',
      country: '',
      city: '',
      phone: '',
      problemSummary: '',
      botcheck: false,
    },
  });

  const onSubmit = async (values) => {
    setSubmitErr('');
    try {
      const res = await submitMedicalEnquiry({
        ...values,
        pathway,
        preferredLocation: values.city,
      });
      setSubmittedRef(res.referenceId);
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
          <h3>Enquiry Delivered ({submittedRef})</h3>
          <p>
            Our team will contact you via WhatsApp, email, or phone to discuss next steps and
            arrange a separate secure channel if medical reports are needed.
          </p>
          <div className="quick-med-card__success-actions">
            <button
              type="button"
              className="med-btn med-btn--outline"
              onClick={() => setSubmittedRef(null)}
            >
              New Enquiry
            </button>
            <Link to="/medical/process" className="med-btn med-btn--primary">
              48h Assessment Process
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
              Specialist Guidance
            </button>
            <button
              type="button"
              className={pathway === 'known' ? 'is-active' : ''}
              onClick={() => setPathway('known')}
            >
              Specific Treatment
            </button>
          </div>

          <form className="quick-med-card__form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <input
              type="checkbox"
              tabIndex={-1}
              autoComplete="off"
              className="sr-only-honeypot"
              aria-hidden="true"
              {...register('botcheck')}
            />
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
              <label htmlFor="qm-email">Email Address *</label>
              <input
                id="qm-email"
                type="email"
                placeholder="you@example.com"
                {...register('email')}
              />
              {errors.email && <span>{errors.email.message}</span>}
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
              <label htmlFor="qm-problem">General Enquiry / Area of Interest *</label>
              <textarea
                id="qm-problem"
                rows={3}
                placeholder="Share your general treatment area, preferred Indian cities, or travel dates..."
                {...register('problemSummary')}
              />
              {errors.problemSummary && <span>{errors.problemSummary.message}</span>}
            </div>

            <div className="quick-med-card__privacy">
              <Lock size={13} aria-hidden="true" />
              <span>
                Do not submit medical reports, prescriptions, identity documents or sensitive
                medical information through this form.
              </span>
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
                Want to specify a medical speciality or travel preferences?{' '}
                <Link to={`/medical/enquiry?mode=${pathway}`}>Open detailed enquiry form</Link>
              </span>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
