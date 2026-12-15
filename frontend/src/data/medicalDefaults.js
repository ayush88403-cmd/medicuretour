/**
 * Medical + Travel Logistics static content (developer-managed).
 * MedicureTour acts strictly as a medical tourism facilitator—not a hospital or doctor—
 * and does not list unapproved hospital or doctor affiliations.
 */

export const MEDICAL_DEFAULTS = {
  pageConfig: {
    landing: {
      eyebrow: 'MEDICAL TOURISM FACILITATION · INDIA',
      title: 'Medical Treatment with Personalised Care',
      subtitle:
        'MedicureTour is a dedicated medical tourism facilitator—not a hospital or healthcare provider. We facilitate access to suitable NABH-accredited Indian hospitals, subject to verified accreditation and actual arrangements, alongside complete travel support.',
      heroMediaId: 'media-med-hero-consultation',
      heroHighlights: [
        'Facilitating access to NABH-accredited hospitals (subject to verification & arrangements)',
        'Specialist team medical-record evaluation targeting quotations within 48 hours',
        'Medical reports shared separately via a secure channel after coordinator contact',
      ],
      quickFormTitle: 'Request a Treatment & Travel Facilitation Plan',
      quickFormSubtitle:
        'Share a basic enquiry now. We follow up via WhatsApp, email, or phone before requesting medical reports securely.',
      quickFormCta: 'Submit Basic Enquiry',
      pathwayOne: {
        badge: 'OPTION 1 · EXPLORE SPECIALITIES & TREATMENTS',
        title: 'Explore Medical Specialities & Care Pathways',
        description:
          'Review clinical specialities, common treatment evaluation pathways, indicative stays, and travel support services before submitting your enquiry.',
        ctaLabel: 'Browse Specialities',
        secondaryLabel: 'Explore Treatments',
      },
      pathwayTwo: {
        badge: 'OPTION 2 · SPECIALIST TEAM ASSESSMENT',
        title: 'Get Matched Through Our Specialist Review Team',
        description:
          'Submit a basic enquiry first. Once our team contacts you via WhatsApp, email, or phone to arrange a separate secure report-sharing channel, our specialist medical team evaluates your records with a target quotation turnaround of 48 hours (subject to required records and specialist availability).',
        ctaLabel: 'Start Medical Enquiry',
        disclaimer:
          'MedicureTour is a facilitation company, not a hospital or physician. We do not diagnose conditions or guarantee treatment outcomes.',
      },
      travelSupportBanner: {
        eyebrow: 'MEDICAL TRAVEL FACILITATION',
        title: 'Travel Arrangements Built Around Your Care Schedule',
        description:
          'From specialist record assessment and NABH-accredited hospital facilitation to visas, airport reception, near-hospital stays, and cleared recovery travel.',
        backgroundMediaId: 'media-med-airport-visa',
      },
      sectionVisibility: {
        services: true,
        specialities: true,
        treatments: true,
        howItWorks: true,
        facilitationOverview: true,
        travelSupport: true,
      },
      sectionHeadings: {
        servicesEyebrow: 'END-TO-END FACILITATION & LOGISTICS',
        servicesTitle: 'Comprehensive Facilitation & Travel Services',
        servicesSubtitle:
          'From basic enquiry and secure report assessment to visa assistance, airport reception, hospital coordination, and recovery travel.',
        treatmentsEyebrow: 'CARE PATHWAYS',
        treatmentsTitle: 'Medical Treatment & Evaluation Pathways',
        treatmentsSubtitle:
          'Review indicative evaluation pathways, typical recovery stays, and travel considerations before requesting a formal specialist assessment.',
        journeyEyebrow: 'HOW IT WORKS',
        journeyTitle: 'Your Step-by-Step Facilitation Journey',
        journeySubtitle:
          'Clear human coordination from initial enquiry and WhatsApp/phone outreach through secure record assessment and hospital arrangements.',
      },
    },

    enquiryHero: {
      eyebrow: 'PATIENT FACILITATION DESK · INDIA',
      title: 'Start Your Medical Facilitation Enquiry',
      subtitle:
        'MedicureTour facilitates access to suitable NABH-accredited hospitals in India (subject to verified accreditation and actual arrangements). Submit a basic enquiry below—our team will contact you via WhatsApp, email, or phone to arrange secure sharing of your medical reports for specialist team assessment targeting a 48-hour quotation turnaround.',
      heroMediaId: 'media-med-hero-consultation',
      formHeading: 'Basic Medical Enquiry Form',
      formSubheading:
        'Do not attach sensitive scans here. Medical records are collected separately via a secure channel arranged by our coordinator.',
      ctaLabel: 'Send Enquiry',
    },

    patientServices: [
      {
        id: 'ms-opinion',
        title: 'Specialist Team Assessment (48h Target)',
        description:
          'Once records are received via our secure channel, a specialist doctor team assesses your case targeting a quotation within 48 hours (subject to complete records & specialist availability).',
        icon: 'stethoscope',
        mediaId: 'media-med-digital-opinion',
      },
      {
        id: 'ms-nabh',
        title: 'NABH-Accredited Hospital Facilitation',
        description:
          'We facilitate introductions and care coordination with suitable NABH-accredited Indian hospitals, subject to verified accreditation and hospital acceptance.',
        icon: 'building-2',
        mediaId: 'media-med-clinical-team',
      },
      {
        id: 'ms-pretravel',
        title: 'Pre-Travel Planning',
        description:
          'Clear coordination covering expected length of stay, companion logistics, and pre-departure preparation.',
        icon: 'calendar',
        mediaId: 'media-med-hero-consultation',
      },
      {
        id: 'ms-visa',
        title: 'Medical Visa Assistance',
        description:
          'Guidance with hospital invitation documentation and medical / medical-attendant visa checklists.',
        icon: 'file-text',
        mediaId: 'media-med-airport-visa',
      },
      {
        id: 'ms-airport',
        title: 'Airport Pickup & Drop',
        description:
          'Flight-tracked arrival reception with wheelchair-accessible or comfortable private transfers.',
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
        id: 'ms-patient-assist',
        title: 'On-Ground Recovery Support',
        description:
          'Dedicated local coordinator, hospital commutes, pharmacy assistance, and leisure outings only when medically cleared.',
        icon: 'heart-handshake',
        mediaId: 'media-med-patient-bedside',
      },
    ],

    processSteps: [
      {
        step: '01',
        title: 'Submit a Basic Enquiry',
        mediaId: 'media-med-digital-opinion',
        description:
          'Share your contact details, preferred speciality or treatment interest, and brief overview through our website enquiry form.',
      },
      {
        step: '02',
        title: 'Coordinator Contact & Secure Report Channel',
        mediaId: 'media-med-clinical-team',
        description:
          'Our team contacts you promptly via WhatsApp, email, or phone and arranges a separate secure channel for sharing your medical records.',
      },
      {
        step: '03',
        title: 'Specialist Team Assessment & 48h Target Quote',
        mediaId: 'media-med-facility-suite',
        description:
          'Our specialist medical team evaluates your reports to facilitate options across suitable NABH-accredited hospitals, targeting a quotation within 48 hours (subject to required records and specialist availability).',
      },
      {
        step: '04',
        title: 'Travel, Visa & Hospital Arrangements',
        mediaId: 'media-med-airport-visa',
        description:
          'Once you choose how to proceed and hospital arrangements are confirmed, we assist with medical visa documents, airport transfers, and stays.',
      },
      {
        step: '05',
        title: 'Recovery Care & Cleared Sightseeing',
        mediaId: 'media-med-patient-bedside',
        description:
          'Follow-up transport, companion support, and optional gentle India sightseeing strictly after medical clearance.',
      },
    ],

    medicalTravelHighlights: [
      {
        id: 'med-assessment',
        icon: 'stethoscope',
        mediaId: 'media-med-digital-opinion',
        title: 'Specialist Team Assessment',
        description:
          'Privately shared medical records are assessed by a specialist team targeting a 48-hour quotation turnaround, subject to records and availability.',
      },
      {
        id: 'med-hospital',
        icon: 'building-2',
        mediaId: 'media-med-clinical-team',
        title: 'Hospital Facilitation',
        description:
          'Facilitating access to suitable NABH-accredited Indian hospitals, subject to verified accreditation and institutional acceptance.',
      },
      {
        id: 'med-pretravel',
        icon: 'calendar',
        mediaId: 'media-med-hero-consultation',
        title: 'Pre-Travel Planning',
        description:
          'Structured stay timelines, companion planning, and pre-departure preparation arranged before international flights.',
      },
      {
        id: 'med-visa',
        icon: 'file-text',
        mediaId: 'media-med-airport-visa',
        title: 'Medical Visa Assistance',
        description:
          'Guidance with medical and attendant visa documentation checklists and required hospital invitation support.',
      },
      {
        id: 'med-airport',
        icon: 'plane',
        mediaId: 'media-med-airport-visa',
        title: 'Airport Pickup & Drop',
        description:
          'Flight-monitored airport reception with comfortable private or wheelchair-accessible transfer arrangements.',
      },
      {
        id: 'med-stay',
        icon: 'hotel',
        mediaId: 'media-hotel-suite',
        title: 'Accommodation Assistance',
        description:
          'Quiet, recovery-friendly hotels and serviced apartments selected close to your treating hospital corridor.',
      },
      {
        id: 'med-recovery',
        icon: 'heart-handshake',
        mediaId: 'media-med-patient-bedside',
        title: 'On-Ground Recovery Support',
        description:
          'Attendant coordination, pharmacy assistance, follow-up scheduling support, and sightseeing only after medical clearance.',
      },
      {
        id: 'med-local',
        icon: 'car',
        mediaId: 'media-med-corridor',
        title: 'Travel & Local Coordination',
        description:
          'Punctual door-to-door chauffeur transport connecting stays, diagnostic appointments, and follow-up visits.',
      },
    ],
    paymentPolicySummary:
      'MedicureTour does not process online medical payments until verified hospital coordination and itinerary details are confirmed directly with the patient.',
  },

  specialities: [
    {
      id: 'spec-cardiology',
      slug: 'cardiology-cardiac-care',
      name: 'Cardiology and Cardiac Care',
      bodyArea: 'Heart & Vascular',
      icon: 'heart-pulse',
      mediaId: 'media-med-clinical-team',
      summary:
        'Facilitation for diagnostic evaluations, interventional cardiology, and cardiac surgical care.',
      description:
        'Covers cardiac imaging review, coronary interventions, valve procedures, and structured post-discharge recovery stays.',
      published: true,
    },
    {
      id: 'spec-orthopedics',
      slug: 'orthopedics-joint-replacement',
      name: 'Orthopedics and Joint Replacement',
      bodyArea: 'Bones & Joints',
      icon: 'activity',
      mediaId: 'media-med-facility-suite',
      summary:
        'Care facilitation for knee replacement, hip replacement, and mobility reconstruction.',
      description:
        'Includes pre-travel X-ray review, joint implant evaluation pathways, physiotherapy planning, and accessible travel logistics.',
      published: true,
    },
    {
      id: 'spec-neurology',
      slug: 'neurology-neurosurgery',
      name: 'Neurology and Neurosurgery',
      bodyArea: 'Brain & Nerves',
      icon: 'brain',
      mediaId: 'media-med-corridor',
      summary:
        'Specialist record evaluation for neurological disorders and cranial neurosurgical consultations.',
      description:
        'Facilitates secure MRI/CT review prior to travel, specialist opinions, and supported post-procedure mobility transfers.',
      published: true,
    },
    {
      id: 'spec-oncology',
      slug: 'oncology-cancer-care',
      name: 'Oncology',
      bodyArea: 'Multidisciplinary Cancer Care',
      icon: 'shield-plus',
      mediaId: 'media-med-diagnostics',
      summary:
        'Multidisciplinary care facilitation across medical, surgical, and radiation oncology pathways.',
      description:
        'Supports specialist review of pathology and imaging reports, treatment planning, and extended-stay companion logistics.',
      published: true,
    },
    {
      id: 'spec-gastro',
      slug: 'gastroenterology',
      name: 'Gastroenterology',
      bodyArea: 'Digestive & Hepatobiliary',
      icon: 'stethoscope',
      mediaId: 'media-med-facility-suite',
      summary:
        'Evaluation facilitation for digestive disorders, hepatobiliary care, and endoscopic procedures.',
      description:
        'Covers gastroenterology consultations, minimally invasive surgical pathways, and recovery nutrition planning.',
      published: true,
    },
    {
      id: 'spec-urology',
      slug: 'urology',
      name: 'Urology',
      bodyArea: 'Urinary Tract Care',
      icon: 'stethoscope',
      mediaId: 'media-med-digital-opinion',
      summary:
        'Structured facilitation for minimally invasive urological evaluations and prostate care.',
      description:
        'Supports pre-travel imaging assessment, specialist opinions, and discreet post-procedure travel comfort.',
      published: true,
    },
    {
      id: 'spec-nephrology',
      slug: 'nephrology',
      name: 'Nephrology',
      bodyArea: 'Kidney Health',
      icon: 'activity',
      mediaId: 'media-med-diagnostics',
      summary:
        'Clinical facilitation for chronic kidney care, renal evaluations, and dialysis travel planning.',
      description:
        'Assists patients with laboratory review coordination, dialysis scheduling logistics, and medical travel preparation.',
      published: true,
    },
    {
      id: 'spec-transplant',
      slug: 'organ-transplant',
      name: 'Organ Transplant',
      bodyArea: 'Transplant Facilitation',
      icon: 'heart-handshake',
      mediaId: 'media-med-digital-opinion',
      summary:
        'Documentation checklists and regulatory facilitation for renal and liver transplant evaluations.',
      description:
        'Provides structured guidance on legal/regulatory evaluation requirements, pre-transplant assessment, and companion stays.',
      published: true,
    },
    {
      id: 'spec-ophthalmology',
      slug: 'ophthalmology',
      name: 'Ophthalmology',
      bodyArea: 'Vision & Eye Care',
      icon: 'eye',
      mediaId: 'media-med-facility-suite',
      summary:
        'Eye care facilitation including cataract, retinal evaluation, and corneal care pathways.',
      description:
        'Streamlined short-stay logistics for vision evaluations, surgical scheduling, and safe post-operative follow-ups.',
      published: true,
    },
    {
      id: 'spec-cosmetic',
      slug: 'cosmetic-plastic-surgery',
      name: 'Cosmetic and Plastic Surgery',
      bodyArea: 'Reconstructive & Aesthetic',
      icon: 'sparkles',
      mediaId: 'media-med-hero-consultation',
      summary:
        'Private facilitation for reconstructive and aesthetic surgical consultations in India.',
      description:
        'Emphasizes confidential case coordination, realistic recovery stays, and calm private accommodation.',
      published: true,
    },
    {
      id: 'spec-fertility',
      slug: 'fertility-ivf',
      name: 'Fertility and IVF',
      bodyArea: 'Reproductive Care',
      icon: 'heart',
      mediaId: 'media-med-hero-consultation',
      summary:
        'Discreet facilitation for fertility evaluations and assisted reproduction treatment timelines.',
      description:
        'Tailored travel timing aligned with treatment calendars and comfortable extended stays.',
      published: true,
    },
    {
      id: 'spec-spine',
      slug: 'spine-care',
      name: 'Spine Care',
      bodyArea: 'Vertebral & Back Care',
      icon: 'activity',
      mediaId: 'media-med-corridor',
      summary:
        'Specialist spine review for disc conditions, spinal stenosis, and minimally invasive options.',
      description:
        'Includes MRI evaluation coordination, neurosurgical/orthopedic spine opinions, and ergonomic mobility transport.',
      published: true,
    },
  ],

  treatments: [
    {
      id: 'treat-cabg',
      slug: 'coronary-bypass-surgery',
      specialityId: 'spec-cardiology',
      mediaId: 'media-med-clinical-team',
      name: 'Coronary Bypass Surgery',
      shortInfo:
        'Cardiac evaluation and surgical facilitation pathway for multi-vessel coronary artery disease.',
      overview:
        'Connects international patients through specialist medical-record review with NABH-accredited cardiac care options (subject to verification and availability) plus structured post-discharge stays.',
      typicalHospitalStay: 'Indicative 7–10 days (subject to clinical evaluation)',
      recoveryConsiderations:
        'Quiet hotel stay recommended for 2–3 weeks post-discharge prior to return travel or cleared sightseeing.',
      published: true,
    },
    {
      id: 'treat-tkr',
      slug: 'knee-replacement',
      specialityId: 'spec-orthopedics',
      mediaId: 'media-med-facility-suite',
      name: 'Knee Replacement',
      shortInfo:
        'Orthopedic assessment, joint implant planning, and guided rehabilitation facilitation.',
      overview:
        'Includes secure pre-travel X-ray review by a specialist team, hospital facilitation, and accessible vehicle transfers during physiotherapy.',
      typicalHospitalStay: 'Indicative 4–6 days (subject to clinical evaluation)',
      recoveryConsiderations:
        'Wheelchair-accessible airport transfers and elevator-equipped recovery accommodation arranged.',
      published: true,
    },
    {
      id: 'treat-hip',
      slug: 'hip-replacement',
      specialityId: 'spec-orthopedics',
      mediaId: 'media-med-facility-suite',
      name: 'Hip Replacement',
      shortInfo:
        'Specialist joint assessment and total or partial hip arthroplasty travel coordination.',
      overview:
        'Facilitates pre-travel imaging review, prosthetic options consultation, inpatient care coordination, and ergonomic post-discharge transport.',
      typicalHospitalStay: 'Indicative 4–6 days (subject to clinical evaluation)',
      recoveryConsiderations:
        'Mobility-friendly ground transfers and calm recovery stays close to rehabilitation support.',
      published: true,
    },
    {
      id: 'treat-spine',
      slug: 'spine-surgery',
      specialityId: 'spec-spine',
      mediaId: 'media-med-corridor',
      name: 'Spine Surgery',
      shortInfo:
        'Spine specialist evaluation for disc prolapse, spinal stenosis, and stabilization options.',
      overview:
        'Facilitates secure MRI review, specialist opinion, surgical or conservative care planning, and ergonomic travel arrangements.',
      typicalHospitalStay: 'Indicative 3–5 days (subject to clinical evaluation)',
      recoveryConsiderations:
        'Post-procedure mobility guidance provided by the treating medical team before local travel.',
      published: true,
    },
    {
      id: 'treat-cancer',
      slug: 'cancer-treatment',
      specialityId: 'spec-oncology',
      mediaId: 'media-med-diagnostics',
      name: 'Cancer Treatment',
      shortInfo:
        'Specialist review of pathology and imaging reports to guide multidisciplinary care options.',
      overview:
        'Helps patients organize biopsy and imaging documentation through a secure channel after initial enquiry for specialist team assessment.',
      typicalHospitalStay: 'Varies by recommended care protocol',
      recoveryConsiderations:
        'Flexible accommodation and extended-stay logistics arranged around multi-week treatment schedules.',
      published: true,
    },
    {
      id: 'treat-transplant',
      slug: 'organ-transplant-care',
      specialityId: 'spec-transplant',
      mediaId: 'media-med-digital-opinion',
      name: 'Organ Transplant',
      shortInfo:
        'Regulatory checklist guidance and pre-transplant evaluation facilitation with partner teams.',
      overview:
        'Supports patients and matched related donors with documentation guidance, specialist record assessment, and extended companion stay planning.',
      typicalHospitalStay: 'Indicative 14–21 days (subject to evaluation & protocols)',
      recoveryConsiderations:
        'Extended sterile-friendly accommodation and close follow-up logistics arranged for patient and donor.',
      published: true,
    },
    {
      id: 'treat-ivf',
      slug: 'ivf-treatment',
      specialityId: 'spec-fertility',
      mediaId: 'media-med-hero-consultation',
      name: 'IVF Treatment',
      shortInfo:
        'Confidential fertility evaluation and cycle-aligned India travel facilitation.',
      overview:
        'Aligns pre-travel hormonal/imaging record sharing with specialist review and private, calm stays timed to treatment milestones.',
      typicalHospitalStay: 'Outpatient visits across 2–3 weeks (indicative)',
      recoveryConsiderations:
        'Private chauffeur transfers and stress-free accommodation scheduled around clinic visits.',
      published: true,
    },
    {
      id: 'treat-cataract',
      slug: 'cataract-surgery',
      specialityId: 'spec-ophthalmology',
      mediaId: 'media-med-facility-suite',
      name: 'Cataract Surgery',
      shortInfo:
        'Short-stay ophthalmology facilitation for lens assessment and cataract care pathways.',
      overview:
        'Coordinates vision evaluation scheduling, day-care procedure support, and calm nearby accommodation for follow-up eye checks.',
      typicalHospitalStay: 'Day-care / 1–2 days follow-up window',
      recoveryConsiderations:
        'Comfortable transfers and companion assistance during initial post-procedure recovery.',
      published: true,
    },
  ],

  hospitals: [],
  doctors: [],
  waitingPeriods: [],
};
