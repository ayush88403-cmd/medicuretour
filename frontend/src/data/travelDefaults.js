/**
 * Only Travel Logistics CMS defaults.
 * Distinct warm India travel-planning domain data: destinations, stays, transport, packages, FAQs.
 */

export const TRAVEL_DEFAULTS = {
  pageConfig: {
    eyebrow: 'ONLY TRAVEL LOGISTICS · INDIA CONCIERGE',
    title: 'Explore India Effortlessly With Dedicated Private Logistics',
    subtitle:
      'From seamless airport arrivals and vetted hotels to private chauffeurs, intercity connections, and curated cultural sightseeing—built purely around your journey.',
    ctaLabel: 'Plan Your Trip',
    heroMediaId: 'media-travel-jaipur',
    howItWorks: [
      {
        step: '01',
        title: 'Share Your Itinerary Preferences',
        description:
          'Tell us your preferred destinations, travel dates, group size, accommodation style, and pace.',
      },
      {
        step: '02',
        title: 'Receive a Custom Logistics Plan',
        description:
          'Our India travel desk prepares vetted hotel options, vehicle allocations, and intercity connections.',
      },
      {
        step: '03',
        title: 'Confirm & Travel With On-Ground Support',
        description:
          'Enjoy punctual airport meet-and-greet, dedicated drivers, and 24/7 WhatsApp & phone concierge throughout your trip.',
      },
    ],
  },

  destinations: [
    {
      id: 'dest-delhi-agra',
      slug: 'delhi-and-agra',
      city: 'New Delhi & Agra',
      region: 'Golden Triangle · North India',
      highlight: 'Imperial Heritage & Taj Mahal Gateways',
      bestSeason: 'October – March',
      mediaId: 'media-travel-agra',
      description:
        'Explore Mughal monuments, vibrant Old Delhi lanes, serene gardens, and sunrise visits to the Taj Mahal with private chauffeur coordination.',
      experiences: [
        'Private sunrise Taj Mahal & Agra Fort guided tour',
        'Chauffeur-driven Old & New Delhi architectural route',
        'Express Gatimaan rail or private highway transfer',
      ],
      published: true,
    },
    {
      id: 'dest-rajasthan',
      slug: 'jaipur-and-udaipur',
      city: 'Jaipur & Udaipur',
      region: 'Rajasthan · Royal Heritage',
      highlight: 'Palace Retreats & Lake Cruises',
      bestSeason: 'October – March',
      mediaId: 'media-panel-travel',
      description:
        'Discover Jaipur’s sandstone forts and Udaipur’s tranquil Lake Pichola with curated heritage hotels and effortless intercity transfers.',
      experiences: [
        'Amber Fort, Hawa Mahal & City Palace private guides',
        'Sunset boat experience on Lake Pichola',
        'Handcrafted heritage stay selection',
      ],
      published: true,
    },
    {
      id: 'dest-kerala',
      slug: 'kerala-backwaters-and-munnar',
      city: 'Kerala Backwaters & Munnar',
      region: 'South India · Nature & Wellness',
      highlight: 'Tranquil Houseboats & Tea Hills',
      bestSeason: 'September – March',
      mediaId: 'media-travel-kerala',
      description:
        'Unwind across palm-lined lagoons in Alleppey, spice estates in Thekkady, and misty tea plantations in Munnar.',
      experiences: [
        'Private traditional houseboat day or overnight cruise',
        'Kochi heritage walk & coastal dining',
        'Scenic chauffeur-driven hill transfers to Munnar',
      ],
      published: true,
    },
    {
      id: 'dest-mumbai',
      slug: 'mumbai-and-coastal-escapes',
      city: 'Mumbai & Coastal Gateways',
      region: 'West India · Cosmopolitan Hub',
      highlight: 'Art Deco Promenade & Island Heritage',
      bestSeason: 'November – February',
      mediaId: 'media-hotel-suite',
      description:
        'Experience India’s coastal financial capital with curated South Mumbai heritage walks, fine dining, and seamless airport arrivals.',
      experiences: [
        'Private chauffeur airport-to-hotel VIP arrival',
        'Colaba, Kala Ghoda & Marine Drive guided tour',
        'Seamless domestic flight links across India',
      ],
      published: true,
    },
  ],

  hotels: [
    {
      id: 'hotel-heritage-palace',
      name: 'Curated 5-Star & Heritage Hotels',
      city: 'Delhi, Jaipur & Udaipur',
      tier: 'Luxury & Heritage',
      mediaId: 'media-hotel-suite',
      description:
        'Handpicked international-standard hotels and historic havelis vetted for comfort, security, and hospitality.',
      published: true,
    },
    {
      id: 'hotel-boutique-city',
      name: 'Modern Business & Boutique Stays',
      city: 'Mumbai, Bengaluru & Chennai',
      tier: 'Upper-Upscale',
      mediaId: 'media-hotel-suite',
      description:
        'Well-located urban properties offering quiet rooms, flexible check-in, and convenient airport proximity.',
      published: true,
    },
  ],

  transportServices: [
    {
      id: 'tr-airport',
      icon: 'plane',
      title: 'Airport Pickup & Drop',
      description:
        'Flight-tracked terminal meet-and-greet with luggage assistance and private air-conditioned vehicles.',
    },
    {
      id: 'tr-hotels',
      icon: 'hotel',
      title: 'Hotels & Accommodation',
      description:
        'Vetted boutique, heritage, and 5-star stays matched to your comfort level and itinerary.',
    },
    {
      id: 'tr-local',
      icon: 'car',
      title: 'Local Transportation',
      description:
        'Dedicated chauffeur-driven sedans and SUVs for full-day city mobility at your schedule.',
    },
    {
      id: 'tr-intercity',
      icon: 'route',
      title: 'Intercity Transportation',
      description:
        'Coordinated domestic flights, executive trains, and private highway cruisers between cities.',
    },
    {
      id: 'tr-tours',
      icon: 'compass',
      title: 'City Tours & Sightseeing',
      description:
        'Licensed multilingual guides, curated monument timings, and cultural experiences without rush.',
    },
    {
      id: 'tr-custom',
      icon: 'sparkles',
      title: 'Customized Travel Experiences',
      description:
        'Tailored culinary walks, family itineraries, accessibility accommodations, and flexible pacing.',
    },
  ],

  travelPackages: [
    {
      id: 'pkg-golden-triangle',
      slug: 'classic-golden-triangle-logistics',
      title: 'Golden Triangle Private Logistics (Delhi · Agra · Jaipur)',
      duration: '6 Days / 5 Nights',
      indicativePrice: 'Custom quote based on hotel tier & dates',
      mediaId: 'media-travel-agra',
      highlights: [
        'Private airport transfers & dedicated SUV throughout',
        'Sunrise Taj Mahal & Jaipur heritage sightseeing',
        'Vetted 4-star or 5-star accommodation options',
      ],
      published: true,
    },
    {
      id: 'pkg-royal-rajasthan',
      slug: 'udaipur-jaipur-heritage-retreat',
      title: 'Royal Rajasthan Escape (Jaipur · Udaipur)',
      duration: '5 Days / 4 Nights',
      indicativePrice: 'Custom quote based on hotel tier & dates',
      mediaId: 'media-panel-travel',
      highlights: [
        'Intercity flight or chauffeur transfer coordination',
        'Lake Pichola sunset cruise & private palace tours',
        'Curated heritage hotel booking support',
      ],
      published: true,
    },
    {
      id: 'pkg-kerala-serene',
      slug: 'kerala-backwaters-hill-sanctuary',
      title: 'Kerala Backwaters & Tea Hills (Kochi · Munnar · Alleppey)',
      duration: '6 Days / 5 Nights',
      indicativePrice: 'Custom quote based on hotel tier & dates',
      mediaId: 'media-travel-kerala',
      highlights: [
        'Cochin airport reception & private hill-station vehicle',
        'Private backwater houseboat cruise with local cuisine',
        'Flexible pacing for families & companions',
      ],
      published: true,
    },
  ],

  faqs: [
    {
      id: 'faq-tr-1',
      question: 'Can I book Only Travel Logistics without any medical services?',
      answer:
        'Yes. Only Travel Logistics is designed specifically for leisure travelers, business visitors, and families seeking reliable airport transfers, vetted hotels, private drivers, intercity connections, and guided sightseeing in India.',
    },
    {
      id: 'faq-tr-2',
      question: 'Are itineraries customizable around my flight arrival times and budget?',
      answer:
        'Every itinerary is tailored after you submit your travel enquiry. You can choose hotel tiers, vehicle types, sightseeing pace, and intercity preferences before confirming anything.',
    },
    {
      id: 'faq-tr-3',
      question: 'Do you provide 24/7 support during the trip?',
      answer:
        'Yes, travelers receive a dedicated India trip coordinator reachable by phone and WhatsApp throughout their stay for schedule adjustments or local assistance.',
    },
    {
      id: 'faq-tr-4',
      question: 'Can companions of medical patients also arrange separate sightseeing?',
      answer:
        'Yes. Family members or companions can coordinate dedicated local tours and hotel stays through our travel desk independently of clinical appointments.',
    },
  ],
};
