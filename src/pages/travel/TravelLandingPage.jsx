import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, CheckCircle2, ChevronDown, MapPin } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { submitTravelEnquiry } from '@/services/cmsService';
import TravelLayout from '@/components/travel/TravelLayout';
import DynamicIcon from '@/components/common/DynamicIcon';
import SmartImage from '@/components/common/SmartImage';
import './TravelLandingPage.scss';

const travelSchema = z.object({
  travelerName: z.string().min(2, 'Please enter your name'),
  email: z.string().email('Please enter a valid email'),
  phone: z.string().min(6, 'Please enter a valid contact number'),
  destination: z.string().min(2, 'Please select or enter a destination'),
  arrivalDate: z.string().min(4, 'Please select an arrival date'),
  departureDate: z.string().min(4, 'Please select a departure date'),
  travelersCount: z.coerce.number().min(1, 'At least 1 traveler'),
  accommodationPreference: z.string().min(2, 'Select accommodation preference'),
  transportNeeds: z.string().min(2, 'Select transport preference'),
  sightseeingInterests: z.string().optional(),
  budget: z.string().optional(),
});

export default function TravelLandingPage() {
  const { cms, resolveMedia, updateCmsSection, isRemoteConnected } = useCms();
  const { pageConfig, destinations, hotels, transportServices, travelPackages, faqs } = cms.travel;
  const heroMedia = resolveMedia(pageConfig.heroMediaId);
  const [openFaq, setOpenFaq] = useState(faqs[0]?.id || null);
  const [submittedRef, setSubmittedRef] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(travelSchema),
    defaultValues: {
      travelerName: '',
      email: '',
      phone: '',
      destination: destinations[0]?.city || 'New Delhi & Agra',
      arrivalDate: '',
      departureDate: '',
      travelersCount: 2,
      accommodationPreference: '4-Star / Boutique Comfort',
      transportNeeds: 'Airport pickup & private chauffeur SUV',
      sightseeingInterests: 'Heritage monuments, local food & cultural walks',
      budget: '',
    },
  });

  const onSubmit = async (values) => {
    const res = await submitTravelEnquiry(values);
    const refId = res.referenceId || `TRV-${Date.now()}`;

    updateCmsSection(
      (prev) => ({
        ...prev,
        admin: {
          ...prev.admin,
          sampleTravelEnquiries: [
            {
              id: refId,
              travelerName: values.travelerName,
              email: values.email,
              destination: values.destination,
              arrivalDate: values.arrivalDate,
              departureDate: values.departureDate,
              travelersCount: values.travelersCount,
              accommodationPreference: values.accommodationPreference,
              transportNeeds: values.transportNeeds,
              status: 'Proposal Pending',
              createdAt: new Date().toISOString().slice(0, 10),
              isSampleData: !isRemoteConnected,
            },
            ...(prev.admin.sampleTravelEnquiries || []),
          ],
        },
      }),
      { publish: true, auditAction: `Logged travel enquiry ${refId}` }
    );

    setSubmittedRef(refId);
    reset();
  };

  return (
    <TravelLayout>
      <Helmet>
        <title>Only Travel Logistics | {cms.brand.name}</title>
      </Helmet>

      {/* Travel Hero */}
      <section className="trv-hero">
        <div className="container trv-hero__grid">
          <div className="trv-hero__copy">
            <span className="trv-eyebrow">{pageConfig.eyebrow}</span>
            <h1 className="trv-title">{pageConfig.title}</h1>
            <p className="trv-subtitle">{pageConfig.subtitle}</p>
            <div className="trv-hero__actions">
              <a href="#travel-enquiry" className="trv-btn trv-btn--primary">
                <span>{pageConfig.ctaLabel}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>
              <Link to="/travel/destinations" className="trv-btn trv-btn--outline">
                Explore Indian Destinations
              </Link>
            </div>
          </div>

          <div className="trv-hero__media">
            <SmartImage
              src={heroMedia.url}
              fallbackSrc={heroMedia.fallbackUrl}
              alt={heroMedia.alt}
            />
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="trv-section trv-section--warm">
        <div className="container">
          <div className="trv-head-row">
            <div>
              <span className="trv-eyebrow">DESTINATIONS IN INDIA</span>
              <h2 className="trv-title" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}>
                Popular Indian Destinations
              </h2>
            </div>
            <Link to="/travel/destinations" className="trv-btn trv-btn--outline">
              View All Destinations <ArrowRight size={15} />
            </Link>
          </div>

          <div className="trv-dest-grid">
            {destinations.filter((d) => d.published).map((dest) => {
              const media = resolveMedia(dest.mediaId);
              return (
                <article key={dest.id} className="trv-dest-card">
                  <div className="trv-dest-card__img">
                    <SmartImage src={media.url} fallbackSrc={media.fallbackUrl} alt={media.alt} />
                  </div>
                  <div className="trv-dest-card__body">
                    <span className="trv-dest-card__region">
                      <MapPin size={13} /> {dest.region}
                    </span>
                    <h3>{dest.city}</h3>
                    <p>{dest.description}</p>
                    <Link
                      to={`/travel/destinations/${dest.slug}`}
                      className="trv-dest-card__link"
                    >
                      Explore destination <ArrowRight size={14} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Core Travel Logistics Services */}
      <section className="trv-section">
        <div className="container">
          <span className="trv-eyebrow">COMPLETE GROUND LOGISTICS</span>
          <h2 className="trv-title" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}>
            Transfers, Stays, Chauffeurs &amp; Sightseeing
          </h2>
          <div className="trv-services-grid">
            {transportServices.map((svc) => (
              <article key={svc.id} className="trv-service-card">
                <div className="trv-service-card__icon">
                  <DynamicIcon name={svc.icon} size={22} />
                </div>
                <h3>{svc.title}</h3>
                <p>{svc.description}</p>
              </article>
            ))}
          </div>

          <div className="trv-hotels-strip">
            {hotels.filter((h) => h.published).map((hotel) => {
              const media = resolveMedia(hotel.mediaId);
              return (
                <div key={hotel.id} className="trv-hotel-card">
                  <div className="trv-hotel-card__img">
                    <SmartImage
                      src={media.url}
                      fallbackSrc={media.fallbackUrl}
                      alt={media.alt}
                      isPlaceholder={media.isPlaceholder}
                      placeholderBadge={media.isPlaceholder ? 'Category Showcase Photo' : ''}
                    />
                  </div>
                  <div className="trv-hotel-card__body">
                    <span className="trv-eyebrow">{hotel.tier}</span>
                    <h3>{hotel.name}</h3>
                    <p style={{ fontSize: '0.82rem', color: '#b85d3b', fontWeight: 600 }}>
                      {hotel.city}
                    </p>
                    <p>{hotel.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Curated Travel Packages */}
      <section id="packages" className="trv-section trv-section--warm">
        <div className="container">
          <span className="trv-eyebrow">CURATED PACKAGES</span>
          <h2 className="trv-title" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}>
            Customizable India Travel Packages
          </h2>
          <div className="trv-pkg-grid">
            {travelPackages.filter((p) => p.published).map((pkg) => {
              const media = resolveMedia(pkg.mediaId);
              return (
                <article key={pkg.id} className="trv-pkg-card">
                  <div className="trv-pkg-card__img">
                    <SmartImage src={media.url} fallbackSrc={media.fallbackUrl} alt={media.alt} />
                  </div>
                  <div className="trv-pkg-card__body">
                    <span className="trv-pkg-card__dur">{pkg.duration}</span>
                    <h3>{pkg.title}</h3>
                    <ul>
                      {pkg.highlights.map((item) => (
                        <li key={item}>
                          <CheckCircle2 size={14} /> <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="trv-pkg-card__price">{pkg.indicativePrice}</p>
                    <a href="#travel-enquiry" className="trv-btn trv-btn--primary">
                      Customize This Itinerary
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* How Travel Assistance Works */}
      <section id="how-it-works" className="trv-section">
        <div className="container">
          <span className="trv-eyebrow">HOW IT WORKS</span>
          <h2 className="trv-title" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}>
            Simple, Personalized Trip Coordination
          </h2>
          <div className="trv-steps-grid">
            {pageConfig.howItWorks.map((item) => (
              <div key={item.step} className="trv-step-card">
                <span>{item.step}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Travel Enquiry Form */}
      <section id="travel-enquiry" className="trv-section trv-section--warm">
        <div className="container trv-enquiry-grid">
          <div>
            <span className="trv-eyebrow">PLAN YOUR TRIP</span>
            <h2 className="trv-title" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)' }}>
              Request a Custom India Travel Plan
            </h2>
            <p className="trv-subtitle">
              Share your destinations, travel dates, group size, accommodation tier, and sightseeing
              interests. Our India travel desk will prepare a tailored logistics proposal.
            </p>
          </div>

          <div className="trv-form-card">
            {submittedRef ? (
              <div className="trv-form-success">
                <CheckCircle2 size={40} color="#b85d3b" />
                <h3>Travel Enquiry Logged</h3>
                <p>
                  Reference: <strong>{submittedRef}</strong>. Our travel desk will prepare options
                  matching your dates and preferences.
                </p>
                <button
                  type="button"
                  className="trv-btn trv-btn--primary"
                  onClick={() => setSubmittedRef(null)}
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="trv-form" noValidate>
                <div className="trv-form__row">
                  <div className="trv-field">
                    <label htmlFor="destination">Preferred Destination(s)</label>
                    <select id="destination" {...register('destination')}>
                      {destinations.map((d) => (
                        <option key={d.id} value={d.city}>
                          {d.city}
                        </option>
                      ))}
                      <option value="Custom Multi-City India Itinerary">
                        Custom Multi-City India Itinerary
                      </option>
                    </select>
                  </div>
                  <div className="trv-field">
                    <label htmlFor="travelersCount">Number of Travelers</label>
                    <input id="travelersCount" type="number" min={1} {...register('travelersCount')} />
                    {errors.travelersCount && <span>{errors.travelersCount.message}</span>}
                  </div>
                </div>

                <div className="trv-form__row">
                  <div className="trv-field">
                    <label htmlFor="arrivalDate">Arrival Date</label>
                    <input id="arrivalDate" type="date" {...register('arrivalDate')} />
                    {errors.arrivalDate && <span>{errors.arrivalDate.message}</span>}
                  </div>
                  <div className="trv-field">
                    <label htmlFor="departureDate">Departure Date</label>
                    <input id="departureDate" type="date" {...register('departureDate')} />
                    {errors.departureDate && <span>{errors.departureDate.message}</span>}
                  </div>
                </div>

                <div className="trv-form__row">
                  <div className="trv-field">
                    <label htmlFor="accommodationPreference">Accommodation Preference</label>
                    <select id="accommodationPreference" {...register('accommodationPreference')}>
                      <option value="5-Star / Heritage Palace">5-Star / Heritage Palace</option>
                      <option value="4-Star / Boutique Comfort">4-Star / Boutique Comfort</option>
                      <option value="Serviced Apartment / Family Stay">
                        Serviced Apartment / Family Stay
                      </option>
                      <option value="Already Booked — Transport Only">
                        Already Booked — Transport Only
                      </option>
                    </select>
                  </div>
                  <div className="trv-field">
                    <label htmlFor="transportNeeds">Transportation Requirements</label>
                    <select id="transportNeeds" {...register('transportNeeds')}>
                      <option value="Airport pickup & private chauffeur SUV">
                        Airport pickup &amp; private chauffeur SUV
                      </option>
                      <option value="Airport transfers only">Airport transfers only</option>
                      <option value="Intercity rail/flights + city chauffeur">
                        Intercity rail/flights + city chauffeur
                      </option>
                    </select>
                  </div>
                </div>

                <div className="trv-form__row">
                  <div className="trv-field">
                    <label htmlFor="sightseeingInterests">Sightseeing Interests</label>
                    <input
                      id="sightseeingInterests"
                      type="text"
                      {...register('sightseeingInterests')}
                    />
                  </div>
                  <div className="trv-field">
                    <label htmlFor="budget">Estimated Budget (Optional)</label>
                    <input id="budget" type="text" placeholder="e.g. USD 2,500" {...register('budget')} />
                  </div>
                </div>

                <div className="trv-form__row">
                  <div className="trv-field">
                    <label htmlFor="travelerName">Your Full Name</label>
                    <input id="travelerName" type="text" {...register('travelerName')} />
                    {errors.travelerName && <span>{errors.travelerName.message}</span>}
                  </div>
                  <div className="trv-field">
                    <label htmlFor="email">Email Address</label>
                    <input id="email" type="email" {...register('email')} />
                    {errors.email && <span>{errors.email.message}</span>}
                  </div>
                </div>

                <div className="trv-field">
                  <label htmlFor="phone">Phone / WhatsApp</label>
                  <input id="phone" type="tel" {...register('phone')} />
                  {errors.phone && <span>{errors.phone.message}</span>}
                </div>

                <button type="submit" className="trv-btn trv-btn--primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Sending...' : 'Submit Travel Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Travel FAQs */}
      <section id="faqs" className="trv-section">
        <div className="container" style={{ maxWidth: 860 }}>
          <span className="trv-eyebrow">FAQS</span>
          <h2 className="trv-title" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.4rem)', marginBottom: 24 }}>
            Frequently Asked Travel Questions
          </h2>
          <div className="trv-faq-list">
            {faqs.map((faq) => {
              const isOpen = openFaq === faq.id;
              return (
                <div key={faq.id} className="trv-faq-item">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      size={18}
                      style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }}
                    />
                  </button>
                  {isOpen && <p>{faq.answer}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </TravelLayout>
  );
}
