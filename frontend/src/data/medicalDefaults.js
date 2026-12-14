/**
 * Medical + Travel Logistics CMS defaults.
 * IMPORTANT: Records marked `isSampleData: true` are clearly labelled sample development
 * entries intended to be replaced with verified hospital/doctor records via the Admin CMS.
 * No real hospital or doctor identities, qualifications, or clinical guarantees are fabricated.
 */

export const MEDICAL_DEFAULTS = {
  pageConfig: {
    landing: {
      eyebrow: 'INTERNATIONAL MEDICAL & TRAVEL COORDINATION',
      title: 'Medical Treatment with Personalised Care',
      subtitle:
        'Trusted coordination across accredited Indian hospitals, verified specialists, transparent waiting estimates, and complete patient travel arrangements.',
      heroMediaId: 'media-med-hero-consultation',
      heroHighlights: [
        'Multi-hospital opinions & transparent coordination',
        'Agency-published estimated waiting periods',
        'Airport pickup, hospital-adjacent stays & recovery care',
      ],
      quickFormTitle: 'Get a Personalised Treatment & Travel Plan',
      quickFormSubtitle:
        'Share your details for a coordinator review—no automated diagnoses or instant binding charges.',
      quickFormCta: 'Request Coordinator Review',
      pathwayOne: {
        badge: 'OPTION 1 · SELF-GUIDED DISCOVERY',
        title: 'I Know What Treatment I Need',
        description:
          'Browse medical specialities, compare treatments, filter hospitals and specialists, review estimated waiting periods, and send an enquiry with your selection.',
        ctaLabel: 'Explore Specialities & Hospitals',
        secondaryLabel: 'Browse Doctors',
      },
      pathwayTwo: {
        badge: 'OPTION 2 · COORDINATOR GUIDANCE',
        title: 'I Need Help Finding the Right Hospital or Doctor',
        description:
          'Share your medical concern, optional history, and reports securely. Our coordination team reviews your enquiry and shares potential hospital and specialist options.',
        ctaLabel: 'Start Guided Medical Enquiry',
        disclaimer:
          'Patient coordination service only — MedicureTour does not diagnose conditions or guarantee clinical suitability.',
      },
      travelSupportBanner: {
        eyebrow: 'CONNECTED TRAVEL & RECOVERY SUPPORT',
        title: 'Travel Arrangements Built Around Your Clinical Schedule',
        description:
          'Once your medical plan is underway, our logistics team coordinates hospital-adjacent stays, airport transfers, local commutes, recovery support, and physician-approved leisure only after recovery.',
        backgroundMediaId: 'media-med-airport-visa',
      },
      sectionVisibility: {
        services: true,
        specialities: true,
        treatments: true,
        howItWorks: true,
        hospitals: true,
        doctors: true,
        travelSupport: true,
      },
      sectionHeadings: {
        servicesEyebrow: 'END-TO-END CARE & LOGISTICS',
        servicesTitle: 'Comprehensive Medical & Travel Services',
        servicesSubtitle:
          'Every step from initial medical opinion and visa letters to airport pickup, hospital coordination, and recovery support.',
        treatmentsEyebrow: 'EXPLORE TREATMENTS',
        treatmentsTitle: 'Common Treatment & Evaluation Pathways',
        treatmentsSubtitle:
          'Inspect clinical evaluation paths, indicative hospital stays, and hospital-specific waiting period estimates.',
        journeyEyebrow: 'HOW IT WORKS',
        journeyTitle: 'Your Step-by-Step Patient Journey',
        journeySubtitle:
          'Clear human coordination from initial enquiry through hospital selection, travel arrangements, and safe recovery.',
      },
    },

    enquiryHero: {
      eyebrow: 'PATIENT COORDINATION DESK · INDIA',
      title: 'Medical Treatment with Personalised Care',
      subtitle:
        'Connect directly with our international care coordinators. Select a hospital and treatment yourself, or describe your medical condition and attach reports for guided specialist recommendations.',
      heroMediaId: 'media-med-hero-consultation',
      formHeading: 'Start Your Medical Enquiry',
      formSubheading: 'Reviewed by our coordination team within 24 hours.',
      ctaLabel: 'Submit Medical Enquiry',
    },

    patientServices: [
      {
        id: 'ms-opinion',
        title: 'Medical Opinion & Consultation',
        description:
          'Structured clinical report review and specialist opinions before you plan international travel.',
        icon: 'stethoscope',
        mediaId: 'media-med-digital-opinion',
      },
      {
        id: 'ms-pretravel',
        title: 'Pre-Travel Consultation',
        description:
          'Video or coordinator-assisted planning covering expected stay duration, companion needs, and recovery timelines.',
        icon: 'calendar',
        mediaId: 'media-med-hero-consultation',
      },
      {
        id: 'ms-visa',
        title: 'Medical Visa Assistance',
        description:
          'Hospital invitation letters and clear documentation checklists for medical and medical-attendant visas.',
        icon: 'file-text',
        mediaId: 'media-med-airport-visa',
      },
      {
        id: 'ms-airport',
        title: 'Airport Transportation',
        description:
          'Flight-tracked airport meet-and-greet with wheelchair-accessible or comfortable private transfers.',
        icon: 'plane',
        mediaId: 'media-med-airport-visa',
      },
      {
        id: 'ms-accommodation',
        title: 'Near-Hospital Accommodation',
        description:
          'Quiet, recovery-friendly hotels and serviced apartments selected close to your treating hospital.',
        icon: 'hotel',
        mediaId: 'media-hotel-suite',
      },
      {
        id: 'ms-hospital-coord',
        title: 'Hospital Coordination',
        description:
          'Appointment scheduling, admission support, interpreter coordination, and transparent waiting estimates.',
        icon: 'building-2',
        mediaId: 'media-med-clinical-team',
      },
      {
        id: 'ms-patient-assist',
        title: 'Patient & Recovery Assistance',
        description:
          'Dedicated local coordinator, pharmacy assistance, follow-up visits, and sightseeing only when medically cleared.',
        icon: 'heart-handshake',
        mediaId: 'media-med-patient-bedside',
      },
    ],

    processSteps: [
      {
        step: '01',
        title: 'Submit Medical Enquiry',
        mediaId: 'media-med-digital-opinion',
        description:
          'Choose a specific hospital, doctor, or treatment—or submit a guided enquiry describing your condition and private medical reports.',
      },
      {
        step: '02',
        title: 'Medical Coordination & Review',
        mediaId: 'media-med-clinical-team',
        description:
          'MedicureTour coordinators review your enquiry and liaise with hospital international desks for specialist feedback.',
      },
      {
        step: '03',
        title: 'Hospital Selection & Waiting Estimates',
        mediaId: 'media-panel-hospital',
        description:
          'Compare hospital options, doctor profiles, and confirmed scheduling beyond agency-published waiting estimates.',
      },
      {
        step: '04',
        title: 'Travel Arrangements & Treatment Support',
        mediaId: 'media-med-airport-visa',
        description:
          'Once you confirm how to proceed, we arrange medical visa support, airport transfers, near-hospital stays, and admission coordination.',
      },
      {
        step: '05',
        title: 'Recovery Care & Optional Sightseeing',
        mediaId: 'media-med-patient-bedside',
        description:
          'Post-discharge follow-ups and gentle sightseeing arranged strictly after physician clearance.',
      },
    ],

    medicalTravelHighlights: [
      {
        id: 'med-stay',
        icon: 'hotel',
        mediaId: 'media-hotel-suite',
        title: 'Accommodation Near Your Hospital',
        description:
          'Quiet, recovery-friendly hotels and serviced apartments vetted for accessibility and proximity to your care center.',
      },
      {
        id: 'med-airport',
        icon: 'plane',
        mediaId: 'media-med-airport-visa',
        title: 'Airport Pickup & Drop',
        description:
          'Dedicated arrival reception with wheelchair-accessible or stretcher-compatible vehicle arrangements on request.',
      },
      {
        id: 'med-local',
        icon: 'car',
        mediaId: 'media-med-corridor',
        title: 'Hospital Transfers & Local Transport',
        description:
          'Punctual door-to-door transport between your hotel, diagnostics labs, and hospital appointments.',
      },
      {
        id: 'med-recovery',
        icon: 'heart-handshake',
        mediaId: 'media-med-patient-bedside',
        title: 'Recovery Assistance',
        description:
          'Attendant coordination, dietary preferences, follow-up scheduling, and pharmacy run support.',
      },
      {
        id: 'med-sightseeing',
        icon: 'compass',
        mediaId: 'media-panel-travel',
        title: 'Sightseeing After Recovery (When Medically Appropriate)',
        description:
          'Gentle city excursions arranged strictly after medical clearance and only when appropriate for your recovery stage.',
      },
    ],
    paymentPolicySummary:
      'Payments are requested strictly after hospital availability and travel itinerary are confirmed with the patient. All transactions are verified server-side.',
  },

  specialities: [
    {
      id: 'spec-cardiology',
      slug: 'cardiology-cardiac-care',
      name: 'Cardiology & Cardiac Care',
      bodyArea: 'Heart & Vascular',
      icon: 'heart-pulse',
      mediaId: 'media-med-clinical-team',
      summary:
        'Coordination for diagnostic evaluations, interventional cardiology, and cardiac surgical consultations.',
      description:
        'Covers non-invasive diagnostics, coronary interventions, valve procedures, and structured post-operative rehabilitation support.',
      published: true,
    },
    {
      id: 'spec-orthopedics',
      slug: 'orthopedics-joint-replacement',
      name: 'Orthopedics & Joint Replacement',
      bodyArea: 'Bones, Joints & Spine',
      icon: 'activity',
      mediaId: 'media-med-facility-suite',
      summary:
        'Hospital and specialist coordination for knee, hip, shoulder, and sports injury care.',
      description:
        'Includes pre-operative imaging review, joint replacement consultations, physiotherapy planning, and mobility-friendly travel logistics.',
      published: true,
    },
    {
      id: 'spec-oncology',
      slug: 'oncology-cancer-care',
      name: 'Oncology & Multidisciplinary Care',
      bodyArea: 'Comprehensive Oncology',
      icon: 'shield-plus',
      mediaId: 'media-med-diagnostics',
      summary:
        'Tumor-board coordination across medical, surgical, and radiation oncology departments.',
      description:
        'Structured medical report evaluation, second-opinion coordination, and extended-stay accommodation planning near oncology centers.',
      published: true,
    },
    {
      id: 'spec-neurology',
      slug: 'neurology-spine-surgery',
      name: 'Neurology & Spine Care',
      bodyArea: 'Brain, Nerves & Spine',
      icon: 'brain',
      mediaId: 'media-med-corridor',
      summary:
        'Specialist consultations for spine conditions, neurovascular care, and movement disorders.',
      description:
        'Coordinated MRI/CT review prior to travel, neurosurgical consultations, and assisted post-procedure mobility transfers.',
      published: true,
    },
    {
      id: 'spec-transplant',
      slug: 'renal-transplant-urology',
      name: 'Renal Care & Urology',
      bodyArea: 'Kidneys & Urinary Tract',
      icon: 'stethoscope',
      mediaId: 'media-med-digital-opinion',
      summary:
        'Regulatory guidance, evaluation coordination, and specialist appointments for renal and urological care.',
      description:
        'Supports international patients with documentation checklists, evaluation scheduling, and companion stay logistics.',
      published: true,
    },
    {
      id: 'spec-fertility',
      slug: 'womens-health-fertility',
      name: "Women's Health & Fertility",
      bodyArea: 'Reproductive & Gynecologic Health',
      icon: 'heart',
      mediaId: 'media-med-hero-consultation',
      summary:
        'Discreet coordination for gynecologic procedures, minimally invasive surgery, and fertility consultations.',
      description:
        'Tailored itinerary timing aligned with cycle calendars and calm recovery stays.',
      published: true,
    },
  ],

  treatments: [
    {
      id: 'treat-cabg',
      slug: 'coronary-artery-bypass-evaluation',
      specialityId: 'spec-cardiology',
      mediaId: 'media-med-clinical-team',
      name: 'Coronary Bypass (CABG) Consultation & Care',
      shortInfo:
        'Comprehensive cardiac evaluation and surgical coordination for multi-vessel coronary artery disease.',
      overview:
        'This pathway connects international patients with cardiac surgery teams for angiogram review, fitness evaluation, surgical consultation, and structured post-discharge recovery stays.',
      typicalHospitalStay: 'Indicative 7–10 days (subject to clinical evaluation)',
      recoveryConsiderations:
        'Quiet hotel stay near the hospital recommended for 2–3 weeks post-discharge prior to return travel or gentle sightseeing.',
      hospitalIds: ['hosp-sample-delhi', 'hosp-sample-mumbai'],
      doctorIds: ['doc-sample-1', 'doc-sample-2'],
      published: true,
      isSampleData: true,
    },
    {
      id: 'treat-tkr',
      slug: 'total-knee-replacement-care',
      specialityId: 'spec-orthopedics',
      mediaId: 'media-med-facility-suite',
      name: 'Total Knee Replacement Evaluation',
      shortInfo:
        'Orthopedic assessment, implant planning, and guided rehabilitation coordination.',
      overview:
        'Includes X-ray review prior to departure, orthopedic surgeon consultation, inpatient surgical coordination, and accessible vehicle transfers during physiotherapy.',
      typicalHospitalStay: 'Indicative 4–6 days (subject to clinical evaluation)',
      recoveryConsiderations:
        'Wheelchair-accessible airport transfers and ground-floor or elevator-equipped recovery accommodation arranged.',
      hospitalIds: ['hosp-sample-delhi', 'hosp-sample-bengaluru'],
      doctorIds: ['doc-sample-3'],
      published: true,
      isSampleData: true,
    },
    {
      id: 'treat-spine',
      slug: 'minimally-invasive-spine-evaluation',
      specialityId: 'spec-neurology',
      mediaId: 'media-med-corridor',
      name: 'Minimally Invasive Spine Evaluation',
      shortInfo:
        'Neurosurgical and spine specialist review for disc prolapse, stenosis, and nerve compression.',
      overview:
        'Coordinates MRI review, specialist opinion, surgical or conservative care planning, and ergonomic travel arrangements.',
      typicalHospitalStay: 'Indicative 3–5 days (subject to clinical evaluation)',
      recoveryConsiderations:
        'Post-procedure mobility guidance provided by the treating clinician before any local travel.',
      hospitalIds: ['hosp-sample-mumbai', 'hosp-sample-bengaluru'],
      doctorIds: ['doc-sample-4'],
      published: true,
      isSampleData: true,
    },
    {
      id: 'treat-onco-board',
      slug: 'multidisciplinary-oncology-opinion',
      specialityId: 'spec-oncology',
      mediaId: 'media-med-diagnostics',
      name: 'Multidisciplinary Oncology Evaluation',
      shortInfo:
        'Coordinated review of pathology and imaging with medical and surgical oncology teams.',
      overview:
        'Helps patients organize biopsy slides, PET-CT reports, and medical summaries for formal clinical review before travelling.',
      typicalHospitalStay: 'Varies by recommended care protocol',
      recoveryConsiderations:
        'Flexible accommodation and extended-stay logistics arranged around multi-week treatment schedules.',
      hospitalIds: ['hosp-sample-delhi', 'hosp-sample-mumbai'],
      doctorIds: ['doc-sample-5'],
      published: true,
      isSampleData: true,
    },
  ],

  hospitals: [
    {
      id: 'hosp-sample-delhi',
      slug: 'sample-multi-specialty-hospital-delhi-ncr',
      name: 'Sample Multi-Specialty Center — New Delhi NCR',
      location: 'New Delhi NCR',
      city: 'New Delhi',
      state: 'Delhi NCR',
      isSampleData: true,
      verificationLabel: 'Sample Development Record — Replace with Verified Client Hospital',
      mediaId: 'media-panel-hospital',
      galleryMediaIds: ['media-panel-hospital', 'media-medical-interior', 'media-med-corridor'],
      overview:
        'Sample quaternary-care hospital profile demonstrating MedicureTour directory structure, facility tags, doctor associations, and hospital-specific treatment waiting periods.',
      facilities: [
        'International Patient Lounge',
        '24/7 Emergency & ICU Support',
        'Interpreter Desk',
        'On-site Pharmacy & Diagnostics',
        'Airport Transfer Coordination',
      ],
      specialityIds: ['spec-cardiology', 'spec-orthopedics', 'spec-oncology'],
      treatmentIds: ['treat-cabg', 'treat-tkr', 'treat-onco-board'],
      published: true,
    },
    {
      id: 'hosp-sample-mumbai',
      slug: 'sample-tertiary-medical-institute-mumbai',
      name: 'Sample Tertiary Medical Institute — Mumbai',
      location: 'Mumbai, Maharashtra',
      city: 'Mumbai',
      state: 'Maharashtra',
      isSampleData: true,
      verificationLabel: 'Sample Development Record — Replace with Verified Client Hospital',
      mediaId: 'media-medical-interior',
      galleryMediaIds: ['media-medical-interior', 'media-panel-hospital'],
      overview:
        'Sample coastal medical center record showcasing independent filtering by city, speciality, associated consultants, and distinct treatment waiting period estimates.',
      facilities: [
        'Dedicated Cardiac & Oncology Wings',
        'International Visa Letter Desk',
        'Wheelchair-Accessible Campus',
        'Companion Accommodation Nearby',
      ],
      specialityIds: ['spec-cardiology', 'spec-oncology', 'spec-neurology'],
      treatmentIds: ['treat-cabg', 'treat-spine', 'treat-onco-board'],
      published: true,
    },
    {
      id: 'hosp-sample-bengaluru',
      slug: 'sample-surgical-specialty-center-bengaluru',
      name: 'Sample Surgical & Neuro Center — Bengaluru',
      location: 'Bengaluru, Karnataka',
      city: 'Bengaluru',
      state: 'Karnataka',
      isSampleData: true,
      verificationLabel: 'Sample Development Record — Replace with Verified Client Hospital',
      mediaId: 'media-med-corridor',
      galleryMediaIds: ['media-med-corridor', 'media-panel-hospital'],
      overview:
        'Sample orthopedic and neurosciences center record structured for CMS publishing, gallery replacement, and waiting-period management.',
      facilities: [
        'Dedicated Physiotherapy Unit',
        'Advanced Neuro & Ortho Imaging',
        'International Care Coordinators',
        'Quiet Recovery Suites Nearby',
      ],
      specialityIds: ['spec-orthopedics', 'spec-neurology', 'spec-transplant'],
      treatmentIds: ['treat-tkr', 'treat-spine'],
      published: true,
    },
  ],

  doctors: [
    {
      id: 'doc-sample-1',
      slug: 'sample-consultant-cardiac-surgery-delhi',
      name: 'Sample Profile: Senior Cardiac Surgery Consultant',
      isSampleData: true,
      verificationLabel: 'Sample Placeholder — Replace with Verified Doctor Profile & Photo',
      mediaId: 'media-doctor-placeholder-b',
      specialityId: 'spec-cardiology',
      hospitalId: 'hosp-sample-delhi',
      location: 'New Delhi NCR',
      qualifications: 'Verified qualifications to be added via Admin CMS',
      experience: 'Verified clinical tenure to be added via Admin CMS',
      bio: 'Sample consultant profile demonstrating how MedicureTour links verified doctors to hospitals, specialities, treatments, and pre-filled medical enquiries.',
      treatmentIds: ['treat-cabg'],
      published: true,
    },
    {
      id: 'doc-sample-2',
      slug: 'sample-consultant-interventional-cardiology-mumbai',
      name: 'Sample Profile: Consultant Interventional Cardiologist',
      isSampleData: true,
      verificationLabel: 'Sample Placeholder — Replace with Verified Doctor Profile & Photo',
      mediaId: 'media-doctor-placeholder-a',
      specialityId: 'spec-cardiology',
      hospitalId: 'hosp-sample-mumbai',
      location: 'Mumbai, Maharashtra',
      qualifications: 'Verified qualifications to be added via Admin CMS',
      experience: 'Verified clinical tenure to be added via Admin CMS',
      bio: 'Sample specialist profile demonstrating multi-hospital directory filtering by location, speciality, and affiliated facility.',
      treatmentIds: ['treat-cabg'],
      published: true,
    },
    {
      id: 'doc-sample-3',
      slug: 'sample-consultant-orthopedic-joint-care-delhi',
      name: 'Sample Profile: Consultant Orthopedic & Joint Specialist',
      isSampleData: true,
      verificationLabel: 'Sample Placeholder — Replace with Verified Doctor Profile & Photo',
      mediaId: 'media-doctor-placeholder-b',
      specialityId: 'spec-orthopedics',
      hospitalId: 'hosp-sample-delhi',
      location: 'New Delhi NCR',
      qualifications: 'Verified qualifications to be added via Admin CMS',
      experience: 'Verified clinical tenure to be added via Admin CMS',
      bio: 'Sample orthopedic specialist record ready for client-provided credentials, portrait photography, and consultation scheduling.',
      treatmentIds: ['treat-tkr'],
      published: true,
    },
    {
      id: 'doc-sample-4',
      slug: 'sample-consultant-spine-neurosurgery-bengaluru',
      name: 'Sample Profile: Consultant Spine & Neurosurgery Specialist',
      isSampleData: true,
      verificationLabel: 'Sample Placeholder — Replace with Verified Doctor Profile & Photo',
      mediaId: 'media-doctor-placeholder-a',
      specialityId: 'spec-neurology',
      hospitalId: 'hosp-sample-bengaluru',
      location: 'Bengaluru, Karnataka',
      qualifications: 'Verified qualifications to be added via Admin CMS',
      experience: 'Verified clinical tenure to be added via Admin CMS',
      bio: 'Sample neurosurgery profile connected to spine evaluation pathways and Bengaluru hospital coordination.',
      treatmentIds: ['treat-spine'],
      published: true,
    },
    {
      id: 'doc-sample-5',
      slug: 'sample-consultant-medical-oncology-mumbai',
      name: 'Sample Profile: Consultant Medical Oncology Specialist',
      isSampleData: true,
      verificationLabel: 'Sample Placeholder — Replace with Verified Doctor Profile & Photo',
      mediaId: 'media-doctor-placeholder-a',
      specialityId: 'spec-oncology',
      hospitalId: 'hosp-sample-mumbai',
      location: 'Mumbai, Maharashtra',
      qualifications: 'Verified qualifications to be added via Admin CMS',
      experience: 'Verified clinical tenure to be added via Admin CMS',
      bio: 'Sample oncology consultant profile structured for tumor-board coordination and international medical enquiry workflows.',
      treatmentIds: ['treat-onco-board'],
      published: true,
    },
  ],

  waitingPeriods: [
    {
      id: 'wait-delhi-cabg',
      hospitalId: 'hosp-sample-delhi',
      treatmentId: 'treat-cabg',
      estimatedWait: 'Estimated 5–7 business days (agency estimate)',
      notes: 'Subject to cardiologist review of recent angiogram and ICU bed confirmation.',
      updatedAt: '2026-12-10',
      published: true,
    },
    {
      id: 'wait-mumbai-cabg',
      hospitalId: 'hosp-sample-mumbai',
      treatmentId: 'treat-cabg',
      estimatedWait: 'Estimated 10–14 business days (agency estimate)',
      notes: 'Typical evaluation window; actual schedule confirmed via hospital coordination.',
      updatedAt: '2026-12-10',
      published: true,
    },
    {
      id: 'wait-delhi-tkr',
      hospitalId: 'hosp-sample-delhi',
      treatmentId: 'treat-tkr',
      estimatedWait: 'Estimated 3–5 business days (agency estimate)',
      notes: 'Pre-operative imaging clearance required prior to confirming surgery dates.',
      updatedAt: '2026-12-09',
      published: true,
    },
    {
      id: 'wait-bengaluru-tkr',
      hospitalId: 'hosp-sample-bengaluru',
      treatmentId: 'treat-tkr',
      estimatedWait: 'Estimated 7–10 business days (agency estimate)',
      notes: 'Includes initial outpatient physiotherapy consultation scheduling.',
      updatedAt: '2026-12-09',
      published: true,
    },
    {
      id: 'wait-mumbai-spine',
      hospitalId: 'hosp-sample-mumbai',
      treatmentId: 'treat-spine',
      estimatedWait: 'Estimated 4–6 business days (agency estimate)',
      notes: 'Recent MRI DICOM files recommended at enquiry stage.',
      updatedAt: '2026-12-08',
      published: true,
    },
    {
      id: 'wait-bengaluru-spine',
      hospitalId: 'hosp-sample-bengaluru',
      treatmentId: 'treat-spine',
      estimatedWait: 'Estimated 6–9 business days (agency estimate)',
      notes: 'Agency estimate only; confirmed directly with neurosciences desk.',
      updatedAt: '2026-12-08',
      published: true,
    },
    {
      id: 'wait-delhi-onco',
      hospitalId: 'hosp-sample-delhi',
      treatmentId: 'treat-onco-board',
      estimatedWait: 'Estimated 2–4 business days for board review',
      notes: 'Expedited pathology and imaging review available upon document completeness.',
      updatedAt: '2026-12-11',
      published: true,
    },
    {
      id: 'wait-mumbai-onco',
      hospitalId: 'hosp-sample-mumbai',
      treatmentId: 'treat-onco-board',
      estimatedWait: 'Estimated 5–7 business days for board review',
      notes: 'Not a guaranteed appointment date; confirmed through coordinator review.',
      updatedAt: '2026-12-11',
      published: true,
    },
  ],
};
