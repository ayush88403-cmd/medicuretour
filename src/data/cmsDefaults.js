import { MEDIA_DEFAULTS } from './mediaDefaults';
import { MEDICAL_DEFAULTS } from './medicalDefaults';
import { TRAVEL_DEFAULTS } from './travelDefaults';
import { ADMIN_DEFAULTS } from './adminDefaults';

/**
 * Unified CMS-ready default content schema for MedicureTour.
 * Preserves all existing homepage keys while powering Medical, Travel, and Admin CMS routes.
 */
export const CMS_DEFAULTS = {
  seo: {
    title: 'MedicureTour | Medical Tourism & Travel Logistics in India',
    description:
      'Seamless international medical tourism, hospital coordination, and dedicated travel logistics across India.',
  },

  brand: {
    name: 'MedicureTour',
    tagline: 'Travel • Heal • Explore',
    email: 'care@medicuretour.com',
    phone: '+91 11 4089 7200',
    headquarters: 'New Delhi, India',
  },

  navigation: {
    items: [
      { id: 'home', label: 'Home', path: '/' },
      { id: 'about', label: 'About', path: '/about' },
      {
        id: 'services',
        label: 'Our Services',
        path: '/services/medical-travel-logistics',
        children: [
          {
            id: 'travel-only',
            label: 'Only Travel Logistics',
            path: '/services/travel-logistics',
          },
          {
            id: 'medical-travel',
            label: 'Medical + Travel Logistics',
            path: '/services/medical-travel-logistics',
          },
        ],
      },
      {
        id: 'destinations',
        label: 'Destinations',
        path: '/travel/destinations',
        children: [
          { id: 'delhi-agra', label: 'New Delhi & Agra', path: '/travel/destinations/delhi-and-agra' },
          { id: 'jaipur-udaipur', label: 'Jaipur & Udaipur', path: '/travel/destinations/jaipur-and-udaipur' },
          { id: 'kerala', label: 'Kerala Backwaters', path: '/travel/destinations/kerala-backwaters-and-munnar' },
          { id: 'mumbai', label: 'Mumbai & Coastal', path: '/travel/destinations/mumbai-and-coastal-escapes' },
        ],
      },
      { id: 'packages', label: 'Packages', path: '/services/travel-logistics#packages' },
      { id: 'contact', label: 'Contact', path: '/contact' },
    ],
    ctaLabel: 'Get in Touch',
  },

  hero: {
    eyebrow: 'MEDICAL TOURISM IN INDIA',
    headlinePrimary: 'Your Journey to India,',
    headlineAccent: 'Made Seamless.',
    subtitle: "Choose the assistance you need. We'll take care of the rest.",
    backgroundImage: {
      mediaId: 'media-hero-taj',
      url: 'https://images.unsplash.com/photo-1587135941948-670b381f08ce?auto=format&fit=crop&w=1920&q=85',
      fallbackUrl:
        'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1920&q=85',
      alt: 'Taj Mahal in Agra, India at golden hour',
    },
    trustLabel: 'Trusted by International Patients',
    trustBadges: [
      { id: 'safe', icon: 'shield-check', label: 'Safe & Reliable' },
      { id: 'expert', icon: 'globe', label: 'Expert Support' },
      { id: 'personalized', icon: 'heart', label: 'Personalized Care' },
    ],
  },

  servicePillars: [
    {
      id: 'only-travel-logistics',
      slug: 'travel-logistics',
      title: 'Only Travel Logistics',
      shortDescription: 'Explore India with complete travel support.',
      ctaLabel: 'Explore Travel Services',
      ctaVariant: 'outline',
      icon: 'luggage',
      image: {
        mediaId: 'media-panel-travel',
        url: 'https://images.unsplash.com/photo-1571586474585-eb06b013a79d?auto=format&fit=crop&w=1200&q=85',
        fallbackUrl:
          'https://images.unsplash.com/photo-1695956353120-54ce5e91632b?auto=format&fit=crop&w=1200&q=85',
        alt: 'Historic lakeside palace and traditional boat in Udaipur, India',
      },
      includedServices: [
        {
          id: 'airport-transfers',
          title: 'Airport pickup and drop',
          description: 'Meet-and-greet arrival service and punctual private transfers.',
          icon: 'plane',
        },
        {
          id: 'hotel-accommodation',
          title: 'Hotel and accommodation assistance',
          description: 'Curated stays near key districts, vetted for international comfort.',
          icon: 'hotel',
        },
        {
          id: 'local-transport',
          title: 'Local transportation',
          description: 'Dedicated chauffeur-driven vehicles for daily city travel.',
          icon: 'car',
        },
        {
          id: 'intercity-transport',
          title: 'Intercity transportation',
          description: 'Comfortable rail, road, and domestic flight coordination across India.',
          icon: 'route',
        },
        {
          id: 'city-tours',
          title: 'City tours and sightseeing',
          description: 'Guided cultural excursions tailored to your pace and itinerary.',
          icon: 'compass',
        },
      ],
    },
    {
      id: 'medical-travel-logistics',
      slug: 'medical-travel-logistics',
      title: 'Medical + Travel Logistics',
      shortDescription: 'Get world-class treatment with end-to-end travel support.',
      ctaLabel: 'Explore Medical Services',
      ctaVariant: 'gold',
      icon: 'medical-cross',
      image: {
        mediaId: 'media-panel-hospital',
        url: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1200&q=85',
        fallbackUrl:
          'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=85',
        alt: 'Modern accredited hospital exterior with glass facade',
      },
      includedServices: [
        {
          id: 'hospital-coordination',
          title: 'Hospital coordination',
          description: 'Direct scheduling and admission support with accredited Indian hospitals.',
          icon: 'building-2',
        },
        {
          id: 'doctor-treatment',
          title: 'Doctor and treatment assistance',
          description: 'Specialist consultations, second opinions, and care plan alignment.',
          icon: 'stethoscope',
        },
        {
          id: 'medical-enquiry',
          title: 'Medical enquiry assistance',
          description: 'Prompt clinical evaluation, cost estimates, and medical visa letters.',
          icon: 'clipboard-plus',
        },
        {
          id: 'medical-accommodation',
          title: 'Accommodation',
          description: 'Recovery-friendly hotels and serviced apartments close to your hospital.',
          icon: 'hotel',
        },
        {
          id: 'medical-transfers',
          title: 'Airport transfers and transportation',
          description: 'Wheelchair-accessible airport pickups and hospital commute logistics.',
          icon: 'car',
        },
        {
          id: 'recovery-support',
          title: 'Recovery support',
          description: 'Post-discharge follow-ups, attendant support, and pharmacy assistance.',
          icon: 'heart-handshake',
        },
        {
          id: 'medical-sightseeing',
          title: 'Sightseeing when medically appropriate',
          description: 'Gentle, physician-approved leisure experiences during recovery.',
          icon: 'map-pin',
        },
      ],
    },
  ],

  pages: [
    {
      id: 'page-home',
      slug: '/',
      name: 'Homepage',
      status: 'published',
      heroMediaId: 'media-hero-taj',
      sections: [
        { id: 'sec-hero', title: 'Hero & Primary Pathways', visible: true, order: 1 },
        { id: 'sec-details', title: 'Tailored Assistance Breakdown', visible: true, order: 2 },
      ],
    },
    {
      id: 'page-medical',
      slug: '/services/medical-travel-logistics',
      name: 'Medical + Travel Landing',
      status: 'published',
      heroMediaId: 'media-panel-hospital',
      sections: [
        { id: 'sec-med-pathways', title: 'Two Patient Pathways', visible: true, order: 1 },
        { id: 'sec-med-specs', title: 'Specialities Snapshot', visible: true, order: 2 },
        { id: 'sec-med-travel', title: 'Connected Travel & Recovery', visible: true, order: 3 },
      ],
    },
    {
      id: 'page-travel',
      slug: '/services/travel-logistics',
      name: 'Only Travel Logistics Landing',
      status: 'published',
      heroMediaId: 'media-travel-jaipur',
      sections: [
        { id: 'sec-trv-hero', title: 'Travel Hero & Plan Trip CTA', visible: true, order: 1 },
        { id: 'sec-trv-dest', title: 'Popular Indian Destinations', visible: true, order: 2 },
        { id: 'sec-trv-services', title: 'Logistics & Packages', visible: true, order: 3 },
        { id: 'sec-trv-faq', title: 'Travel FAQs & Enquiry', visible: true, order: 4 },
      ],
    },
  ],

  mediaLibrary: MEDIA_DEFAULTS,
  medical: MEDICAL_DEFAULTS,
  travel: TRAVEL_DEFAULTS,
  admin: ADMIN_DEFAULTS,

  // Kept at top-level for existing homepage components
  destinations: TRAVEL_DEFAULTS.destinations,
};
