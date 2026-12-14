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
    id: 'media-med-hero-consultation',
    title: 'Medical Hero — Physician & Patient Care Consultation',
    folder: 'medical-hero',
    url: 'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=1600&q=85',
    mobileUrl:
      'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=960&q=80',
    fallbackUrl:
      'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1600&q=85',
    alt: 'Physician speaking warmly with a patient during a clinical consultation',
    attribution: 'Unsplash Stock Photography',
    license: 'Unsplash License',
    isPlaceholder: false,
    assignedTo: ['medical.landing.hero', 'medical.enquiry.hero'],
  },
  {
    id: 'media-med-digital-opinion',
    title: 'Medical Opinion & Digital Case Review',
    folder: 'medical-services',
    url: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=85',
    mobileUrl:
      'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80',
    fallbackUrl:
      'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=1200&q=85',
    alt: 'Clinician reviewing patient records and medical opinion digitally',
    attribution: 'Unsplash Stock Photography',
    license: 'Unsplash License',
    isPlaceholder: false,
    assignedTo: ['medical.services.opinion', 'medical.process.review'],
  },
  {
    id: 'media-med-clinical-team',
    title: 'Clinical Team Coordination',
    folder: 'medical-services',
    url: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=85',
    mobileUrl:
      'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
    fallbackUrl:
      'https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=1200&q=85',
    alt: 'Hospital clinical specialists coordinating treatment pathways',
    attribution: 'Unsplash Stock Photography',
    license: 'Unsplash License',
    isPlaceholder: false,
    assignedTo: ['medical.services.coordination', 'medical.treatments.cardiac'],
  },
  {
    id: 'media-med-facility-suite',
    title: 'Modern Clinical Treatment Suite',
    folder: 'medical-services',
    url: 'https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=1200&q=85',
    mobileUrl:
      'https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=800&q=80',
    fallbackUrl:
      'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1200&q=85',
    alt: 'Bright modern treatment and diagnostics suite in a medical facility',
    attribution: 'Unsplash Stock Photography',
    license: 'Unsplash License',
    isPlaceholder: false,
    assignedTo: ['medical.treatments.ortho', 'medical.treatments.spine'],
  },
  {
    id: 'media-med-patient-bedside',
    title: 'In-Person Patient Assistance & Recovery',
    folder: 'medical-services',
    url: 'https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&w=1200&q=85',
    mobileUrl:
      'https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&w=800&q=80',
    fallbackUrl:
      'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=1200&q=85',
    alt: 'Doctor checking on a recovering patient in a bright hospital room',
    attribution: 'Unsplash Stock Photography',
    license: 'Unsplash License',
    isPlaceholder: false,
    assignedTo: ['medical.services.patient-assistance', 'medical.process.treatment'],
  },
  {
    id: 'media-med-diagnostics',
    title: 'Clinical Stethoscope & Specialist Assessment',
    folder: 'medical-services',
    url: 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=1200&q=85',
    mobileUrl:
      'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=800&q=80',
    fallbackUrl:
      'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=85',
    alt: 'Healthcare specialist with stethoscope conducting medical evaluation',
    attribution: 'Unsplash Stock Photography',
    license: 'Unsplash License',
    isPlaceholder: false,
    assignedTo: ['medical.specialities.oncology', 'medical.treatments.onco'],
  },
  {
    id: 'media-med-corridor',
    title: 'Hospital Campus Interior (Generic Illustrative)',
    folder: 'medical-facilities',
    url: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1200&q=85',
    mobileUrl:
      'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=800&q=80',
    fallbackUrl:
      'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=85',
    alt: 'Modern hospital corridor (generic illustrative placeholder awaiting hospital-approved media)',
    attribution: 'Unsplash Stock Photography',
    license: 'Unsplash License',
    isPlaceholder: true,
    assignedTo: ['medical.hospitals.corridor'],
  },
  {
    id: 'media-med-airport-visa',
    title: 'International Arrival & Airport Transfers',
    folder: 'medical-services',
    url: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1200&q=85',
    mobileUrl:
      'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=800&q=80',
    fallbackUrl:
      'https://images.unsplash.com/photo-1571586474585-eb06b013a79d?auto=format&fit=crop&w=1200&q=85',
    alt: 'International air travel and airport coordination for arriving patients',
    attribution: 'Unsplash Stock Photography',
    license: 'Unsplash License',
    isPlaceholder: false,
    assignedTo: ['medical.services.visa', 'medical.services.airport', 'medical.process.travel'],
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
    assignedTo: ['home.servicePillars.medical', 'medical.hospitals.sample-delhi'],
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
    assignedTo: ['hotels.suite', 'medical.services.accommodation'],
  },
];
