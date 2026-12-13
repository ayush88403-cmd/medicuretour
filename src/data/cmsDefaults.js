/**
 * CMS-ready default content schema for MedicureTour.
 * In production, these structures map 1:1 to MongoDB collections managed via the
 * Admin Dashboard (homepage settings, service pillars, destinations, hospitals, packages).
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
        path: '/services/travel-logistics',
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
        path: '/destinations',
        children: [
          { id: 'delhi-ncr', label: 'New Delhi & NCR', path: '/destinations#delhi' },
          { id: 'mumbai', label: 'Mumbai', path: '/destinations#mumbai' },
          { id: 'jaipur-udaipur', label: 'Jaipur & Udaipur', path: '/destinations#rajasthan' },
          { id: 'chennai-bengaluru', label: 'Chennai & Bengaluru', path: '/destinations#south' },
        ],
      },
      { id: 'packages', label: 'Packages', path: '/packages' },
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

  destinations: [
    {
      id: 'delhi',
      city: 'New Delhi & NCR',
      highlight: 'Quaternary Care & Heritage Gateways',
      description: 'Home to JCI-accredited multi-specialty institutes and iconic monuments.',
    },
    {
      id: 'mumbai',
      city: 'Mumbai',
      highlight: 'Oncology, Cardiac & Coastal Stays',
      description: 'Leading clinical centers paired with international hospitality.',
    },
    {
      id: 'rajasthan',
      city: 'Jaipur & Udaipur',
      highlight: 'Heritage Recovery & Cultural Tours',
      description: 'Serene palace retreats ideal for companions and post-care leisure.',
    },
    {
      id: 'south',
      city: 'Chennai & Bengaluru',
      highlight: 'Transplant, Orthopedics & Wellness',
      description: 'Renowned clinical precision surrounded by tranquil garden cities.',
    },
  ],
};
