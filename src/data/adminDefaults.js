/**
 * Admin CMS operational defaults: sample enquiries, bookings scaffold, roles, SEO, and audit logs.
 * Explicitly marked as sample preview entries when backend API is not connected.
 */

export const ADMIN_DEFAULTS = {
  roles: [
    { id: 'super_admin', label: 'Super Admin', permissions: ['all'] },
    {
      id: 'content_editor',
      label: 'Content & Media Editor',
      permissions: ['pages', 'media', 'seo', 'destinations', 'packages'],
    },
    {
      id: 'medical_coordinator',
      label: 'Medical Coordinator',
      permissions: ['hospitals', 'doctors', 'treatments', 'waitingPeriods', 'medicalEnquiries'],
    },
    {
      id: 'travel_coordinator',
      label: 'Travel Coordinator',
      permissions: ['destinations', 'hotels', 'packages', 'travelEnquiries'],
    },
  ],

  sampleUsers: [
    {
      id: 'usr-1',
      name: 'Operations Lead (Sample Admin)',
      email: 'admin@medicuretour.com',
      role: 'super_admin',
      status: 'Active',
    },
    {
      id: 'usr-2',
      name: 'International Care Desk (Sample Coordinator)',
      email: 'care@medicuretour.com',
      role: 'medical_coordinator',
      status: 'Active',
    },
    {
      id: 'usr-3',
      name: 'India Travel Desk (Sample Coordinator)',
      email: 'travel@medicuretour.com',
      role: 'travel_coordinator',
      status: 'Active',
    },
  ],

  sampleMedicalEnquiries: [
    {
      id: 'MED-2026-101',
      pathway: 'guided',
      patientName: 'Sample Enquiry — International Patient',
      country: 'United Kingdom',
      email: 'patient.sample@example.com',
      phone: '+44 7700 900111',
      specialityId: 'spec-cardiology',
      hospitalId: '',
      doctorId: '',
      treatmentId: '',
      preferredLocation: 'New Delhi NCR',
      budgetRange: 'Flexible / Requesting estimate',
      problemSummary:
        'Sample guided enquiry: Seeking coordinator review for cardiac consultation and travel stay.',
      hasPrivateDocuments: true,
      privateDocumentNote: 'Stored in private encrypted medical bucket (never in public Media Library)',
      status: 'Under Coordinator Review',
      createdAt: '2026-12-12',
      isSampleData: true,
    },
  ],

  sampleTravelEnquiries: [
    {
      id: 'TRV-2026-201',
      travelerName: 'Sample Traveler — Leisure Itinerary',
      email: 'traveler.sample@example.com',
      destination: 'Jaipur & Udaipur',
      arrivalDate: '2027-01-18',
      departureDate: '2027-01-25',
      travelersCount: 2,
      accommodationPreference: 'Heritage / 5-Star',
      transportNeeds: 'Airport pickup + private intercity SUV',
      status: 'Proposal Pending',
      createdAt: '2026-12-12',
      isSampleData: true,
    },
  ],

  sampleBookings: [
    {
      id: 'BKG-2026-001',
      referenceEnquiryId: 'MED-2026-101',
      clientName: 'Sample Booking Workflow Record',
      track: 'Medical + Travel Logistics',
      stage: 'Hospital Coordination Pending Confirmation',
      advancePercentage: 25,
      paymentStatus: 'Not Requested (Awaiting Hospital Confirmation)',
      totalEstimate: 'Pending confirmed hospital quote',
      isSampleData: true,
    },
  ],

  paymentConfig: {
    advanceBookingAllowedOnlyAfterConfirmation: true,
    defaultAdvancePercentage: 25,
    supportedMilestones: ['Advance Payment', 'Full Payment', 'Remaining Balance'],
    refundPolicySummary:
      'Payments are requested strictly after hospital availability and travel itinerary are confirmed by the client. Verified server-side via payment gateway webhooks.',
  },

  seoPages: [
    {
      route: '/',
      title: 'MedicureTour | Medical Tourism & Travel Logistics in India',
      description:
        'Seamless international medical tourism, hospital coordination, and dedicated travel logistics across India.',
    },
    {
      route: '/services/medical-travel-logistics',
      title: 'Medical + Travel Logistics | MedicureTour India',
      description:
        'Discover accredited Indian hospitals, specialists, treatment guides, waiting period estimates, and coordinated patient travel.',
    },
    {
      route: '/services/travel-logistics',
      title: 'Only Travel Logistics | Curated India Travel Concierge',
      description:
        'Private airport transfers, vetted hotels, chauffeur transport, and curated Indian sightseeing packages.',
    },
  ],

  auditLogs: [
    {
      id: 'log-1',
      actor: 'System Seed',
      action: 'Initialized CMS schema defaults (Local Preview Mode)',
      timestamp: '2026-12-13 15:45',
    },
  ],
};
