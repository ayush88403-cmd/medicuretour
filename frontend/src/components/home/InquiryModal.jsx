import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, X } from 'lucide-react';
import { submitInquiry } from '@/services/cmsService';
import './InquiryModal.scss';

const inquirySchema = z.object({
  fullName: z.string().min(2, 'Please enter your full name'),
  email: z.string().email('Please enter a valid email address'),
  country: z.string().min(2, 'Please enter your country of residence'),
  phone: z.string().min(6, 'Please enter a valid contact number'),
  serviceType: z.enum(['Only Travel Logistics', 'Medical + Travel Logistics']),
  notes: z.string().min(10, 'Please share a brief overview of your requirements'),
});

export default function InquiryModal({ isOpen, initialServiceType, onClose }) {
  const [submittedRef, setSubmittedRef] = useState(null);
  const [submitError, setSubmitError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      fullName: '',
      email: '',
      country: '',
      phone: '',
      serviceType: initialServiceType || 'Medical + Travel Logistics',
      notes: '',
    },
  });

  useEffect(() => {
    if (initialServiceType) {
      setValue('serviceType', initialServiceType);
    }
  }, [initialServiceType, setValue]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleEsc = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const onSubmit = async (values) => {
    setSubmitError('');
    try {
      const response = await submitInquiry(values);
      setSubmittedRef(response.referenceId || 'CONFIRMED');
      reset();
    } catch (err) {
      setSubmitError(err.message || 'Unable to submit enquiry.');
    }
  };

  const handleClose = () => {
    setSubmittedRef(null);
    setSubmitError('');
    onClose();
  };

  return (
    <div className="inquiry-modal" role="dialog" aria-modal="true" aria-labelledby="inquiry-title">
      <div className="inquiry-modal__backdrop" onClick={handleClose} />

      <div className="inquiry-modal__panel">
        <button
          type="button"
          className="inquiry-modal__close"
          onClick={handleClose}
          aria-label="Close inquiry modal"
        >
          <X size={20} />
        </button>

        {submittedRef ? (
          <div className="inquiry-modal__success">
            <CheckCircle2 size={44} className="inquiry-modal__success-icon" />
            <h2 id="inquiry-title">Request Received</h2>
            <p>
              Our international care and travel coordination desk has logged your enquiry
              (Reference: <strong>{submittedRef}</strong>). A coordinator will respond within
              24 hours.
            </p>
            <button type="button" className="inquiry-modal__submit" onClick={handleClose}>
              Return to Page
            </button>
          </div>
        ) : (
          <>
            <div className="inquiry-modal__header">
              <span className="inquiry-modal__eyebrow">INTERNATIONAL DESK</span>
              <h2 id="inquiry-title">Plan Your Assistance</h2>
              <p>
                Tell us whether you need travel logistics or complete medical and travel
                coordination.
              </p>
            </div>

            <form className="inquiry-modal__form" onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="inquiry-modal__field">
                <label htmlFor="serviceType">Service Track</label>
                <select id="serviceType" {...register('serviceType')}>
                  <option value="Only Travel Logistics">Only Travel Logistics</option>
                  <option value="Medical + Travel Logistics">Medical + Travel Logistics</option>
                </select>
              </div>

              <div className="inquiry-modal__row">
                <div className="inquiry-modal__field">
                  <label htmlFor="fullName">Full Name</label>
                  <input id="fullName" type="text" placeholder="e.g. Sarah Jenkins" {...register('fullName')} />
                  {errors.fullName && <span className="inquiry-modal__error">{errors.fullName.message}</span>}
                </div>

                <div className="inquiry-modal__field">
                  <label htmlFor="email">Email Address</label>
                  <input id="email" type="email" placeholder="you@example.com" {...register('email')} />
                  {errors.email && <span className="inquiry-modal__error">{errors.email.message}</span>}
                </div>
              </div>

              <div className="inquiry-modal__row">
                <div className="inquiry-modal__field">
                  <label htmlFor="country">Country</label>
                  <input id="country" type="text" placeholder="e.g. United Kingdom" {...register('country')} />
                  {errors.country && <span className="inquiry-modal__error">{errors.country.message}</span>}
                </div>

                <div className="inquiry-modal__field">
                  <label htmlFor="phone">Phone / WhatsApp</label>
                  <input id="phone" type="tel" placeholder="+44 7700 900077" {...register('phone')} />
                  {errors.phone && <span className="inquiry-modal__error">{errors.phone.message}</span>}
                </div>
              </div>

              <div className="inquiry-modal__field">
                <label htmlFor="notes">Requirements &amp; Preferred Dates</label>
                <textarea
                  id="notes"
                  rows={3}
                  placeholder="Share preferred Indian cities, travel dates, or treatment specialty..."
                  {...register('notes')}
                />
                {errors.notes && <span className="inquiry-modal__error">{errors.notes.message}</span>}
              </div>

              {submitError && <p className="inquiry-modal__error">{submitError}</p>}

              <button type="submit" className="inquiry-modal__submit" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit Enquiry'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
