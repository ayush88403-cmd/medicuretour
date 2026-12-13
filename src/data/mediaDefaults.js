/**
 * Centralized Media Library defaults.
 * Zero AI-generated images. Every asset records source attribution/license
 * and flags generic/illustrative hospital or doctor placeholders until client assets are uploaded.
 */

export const MEDIA_DEFAULTS = [
  {
    id: 'media-hero-taj',
    title: 'Taj Mahal Golden Hour Backdrop',
    folder: 'homepage',
    url: 'https://images.unsplash.com/photo-1587135941948-670b381f08ce?auto=format&fit=crop&w=1920&q=85',
    mobileUrl:
      'https://images.unsplash.com/photo-1587135941948-670b381f08ce?auto=format&fit=crop&w=1080&q=80',
    fallbackUrl:
      'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1920&q=85',
    alt: 'Taj Mahal in Agra, India at golden hour',
    attribution: 'Unsplash Stock Photography',
    license: 'Unsplash License',
    isPlaceholder: false,
    assignedTo: ['home.hero.backgroundImage'],
  },
  {
    id: 'media-panel-travel',
    title: 'Udaipur Lakeside Palace & Boat',
    folder: 'homepage',
    url: 'https://images.unsplash.com/photo-1571586474585-eb06b013a79d?auto=format&fit=crop&w=1200&q=85',
    mobileUrl:
      'https://images.unsplash.com/photo-1571586474585-eb06b013a79d?auto=format&fit=crop&w=800&q=80',
    fallbackUrl:
      'https://images.unsplash.com/photo-1695956353120-54ce5e91632b?auto=format&fit=crop&w=1200&q=85',
    alt: 'Historic lakeside palace and traditional boat in Udaipur, India',
    attribution: 'Unsplash Stock Photography',
    license: 'Unsplash License',
    isPlaceholder: false,
    assignedTo: ['home.servicePillars.travel'],
  },
  {
    id: 'media-panel-hospital',
    title: 'Modern Hospital Exterior (Generic Illustrative)',
    folder: 'medical-facilities',
    url: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1200&q=85',
    mobileUrl:
      'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=800&q=80',
    fallbackUrl:
      'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=85',
    alt: 'Modern hospital architectural exterior (generic illustrative stock photograph)',
    attribution: 'Unsplash Stock Photography',
    license: 'Unsplash License',
    isPlaceholder: true,
    assignedTo: ['home.servicePillars.medical', 'medical.landing.hero'],
  },
  {
    id: 'media-medical-interior',
    title: 'Clinical Corridor & Reception (Generic Illustrative)',
    folder: 'medical-facilities',
    url: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1400&q=85',
    mobileUrl:
      'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80',
    fallbackUrl:
      'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1400&q=85',
    alt: 'Modern clinical interior (generic placeholder awaiting hospital-approved media)',
    attribution: 'Unsplash Stock Photography',
    license: 'Unsplash License',
    isPlaceholder: true,
    assignedTo: ['medical.hospitals.banner', 'medical.process.banner'],
  },
  {
    id: 'media-doctor-placeholder-a',
    title: 'Generic Medical Consultation Visual',
    folder: 'doctors',
    url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80',
    mobileUrl:
      'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80',
    fallbackUrl:
      'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80',
    alt: 'Generic illustrative medical professional portrait (awaiting verified doctor photograph)',
    attribution: 'Unsplash Stock Photography',
    license: 'Unsplash License',
    isPlaceholder: true,
    assignedTo: ['doctors.placeholder.a'],
  },
  {
    id: 'media-doctor-placeholder-b',
    title: 'Generic Specialist Visual',
    folder: 'doctors',
    url: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=800&q=80',
    mobileUrl:
      'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=600&q=80',
    fallbackUrl:
      'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80',
    alt: 'Generic illustrative specialist portrait (awaiting verified doctor photograph)',
    attribution: 'Unsplash Stock Photography',
    license: 'Unsplash License',
    isPlaceholder: true,
    assignedTo: ['doctors.placeholder.b'],
  },
  {
    id: 'media-travel-jaipur',
    title: 'Hawa Mahal, Jaipur Architecture',
    folder: 'destinations',
    url: 'https://images.unsplash.com/photo-1524230507669-5ff97982bb5e?auto=format&fit=crop&w=1400&q=85',
    mobileUrl:
      'https://images.unsplash.com/photo-1524230507669-5ff97982bb5e?auto=format&fit=crop&w=800&q=80',
    fallbackUrl:
      'https://images.unsplash.com/photo-1712648024400-a3dce39ceffc?auto=format&fit=crop&w=1400&q=85',
    alt: 'Hawa Mahal and Jaipur heritage skyline in Rajasthan, India',
    attribution: 'Unsplash Stock Photography',
    license: 'Unsplash License',
    isPlaceholder: false,
    assignedTo: ['travel.landing.hero', 'destinations.rajasthan'],
  },
  {
    id: 'media-travel-kerala',
    title: 'Kerala Backwaters Houseboat',
    folder: 'destinations',
    url: 'https://images.unsplash.com/photo-1560239069-e3225e68267a?auto=format&fit=crop&w=1400&q=85',
    mobileUrl:
      'https://images.unsplash.com/photo-1560239069-e3225e68267a?auto=format&fit=crop&w=800&q=80',
    fallbackUrl:
      'https://images.unsplash.com/photo-1571586474585-eb06b013a79d?auto=format&fit=crop&w=1400&q=85',
    alt: 'Traditional wooden houseboat on tranquil Kerala backwaters in India',
    attribution: 'Unsplash Stock Photography',
    license: 'Unsplash License',
    isPlaceholder: false,
    assignedTo: ['destinations.kerala'],
  },
  {
    id: 'media-travel-agra',
    title: 'Agra Taj Mahal Morning View',
    folder: 'destinations',
    url: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1400&q=85',
    mobileUrl:
      'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=800&q=80',
    fallbackUrl:
      'https://images.unsplash.com/photo-1587135941948-670b381f08ce?auto=format&fit=crop&w=1400&q=85',
    alt: 'Taj Mahal marble mausoleum in Agra, India',
    attribution: 'Unsplash Stock Photography',
    license: 'Unsplash License',
    isPlaceholder: false,
    assignedTo: ['destinations.delhi-agra'],
  },
  {
    id: 'media-hotel-suite',
    title: 'Comfortable Recovery & Travel Suite',
    folder: 'hotels',
    url: 'https://plus.unsplash.com/premium_photo-1661964402307-02267d1423f5?auto=format&fit=crop&w=1200&q=80',
    mobileUrl:
      'https://plus.unsplash.com/premium_photo-1661964402307-02267d1423f5?auto=format&fit=crop&w=800&q=80',
    fallbackUrl:
      'https://images.unsplash.com/photo-1571586474585-eb06b013a79d?auto=format&fit=crop&w=1200&q=80',
    alt: 'Bright contemporary hotel room interior (illustrative accommodation category photo)',
    attribution: 'Unsplash Stock Photography',
    license: 'Unsplash License',
    isPlaceholder: true,
    assignedTo: ['hotels.suite'],
  },
];
