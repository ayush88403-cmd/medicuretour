import mongoose from 'mongoose';

const { Schema } = mongoose;

export const MEDICAL_ENQUIRY_STATUSES = [
  'New Enquiry — Pending Coordinator Review',
  'Under Coordinator Review',
  'Hospital Options Shared With Patient',
  'Availability Confirmed',
  'Quotation Issued',
  'Cancelled',
  'Archived',
];

export const TRAVEL_ENQUIRY_STATUSES = [
  'Proposal Pending',
  'Under Coordinator Review',
  'Quotation Issued',
  'Confirmed',
  'Cancelled',
  'Archived',
];

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['super_admin', 'medical_coordinator', 'travel_coordinator'],
      default: 'medical_coordinator',
    },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const specialitySchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    bodyArea: { type: String },
    icon: { type: String, default: 'stethoscope' },
    mediaId: { type: String },
    summary: { type: String },
    description: { type: String },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const treatmentSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    specialityId: { type: Schema.Types.ObjectId, ref: 'Speciality', required: true },
    mediaId: { type: String },
    name: { type: String, required: true },
    shortInfo: { type: String },
    overview: { type: String },
    typicalHospitalStay: { type: String },
    recoveryConsiderations: { type: String },
    hospitalIds: [{ type: Schema.Types.ObjectId, ref: 'Hospital' }],
    doctorIds: [{ type: Schema.Types.ObjectId, ref: 'Doctor' }],
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const hospitalSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    city: { type: String, required: true, index: true },
    state: { type: String },
    location: { type: String, required: true },
    overview: { type: String },
    facilities: [{ type: String }],
    mediaId: { type: String },
    galleryMediaIds: [{ type: String }],
    specialityIds: [{ type: Schema.Types.ObjectId, ref: 'Speciality' }],
    treatmentIds: [{ type: Schema.Types.ObjectId, ref: 'Treatment' }],
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const doctorSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    specialityId: { type: Schema.Types.ObjectId, ref: 'Speciality', required: true },
    hospitalId: { type: Schema.Types.ObjectId, ref: 'Hospital', required: true },
    location: { type: String },
    qualifications: { type: String },
    experience: { type: String },
    bio: { type: String },
    mediaId: { type: String },
    treatmentIds: [{ type: Schema.Types.ObjectId, ref: 'Treatment' }],
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const waitingPeriodSchema = new Schema(
  {
    hospitalId: { type: Schema.Types.ObjectId, ref: 'Hospital', required: true },
    treatmentId: { type: Schema.Types.ObjectId, ref: 'Treatment', required: true },
    estimatedWait: { type: String, required: true },
    notes: { type: String, default: 'Agency estimate; subject to hospital confirmation.' },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);
waitingPeriodSchema.index({ hospitalId: 1, treatmentId: 1 }, { unique: true });

const destinationSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    city: { type: String, required: true },
    region: { type: String },
    highlight: { type: String },
    bestSeason: { type: String },
    description: { type: String },
    experiences: [{ type: String }],
    mediaId: { type: String },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const travelPackageSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    duration: { type: String },
    indicativePrice: { type: String },
    highlights: [{ type: String }],
    mediaId: { type: String },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const recommendationSubSchema = new Schema(
  {
    hospitalId: { type: Schema.Types.ObjectId, ref: 'Hospital', required: true },
    doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor', default: null },
    treatmentId: { type: Schema.Types.ObjectId, ref: 'Treatment', default: null },
    estimatedWaitingPeriod: { type: String, default: '' },
    coordinatorNotes: { type: String, default: '' },
    recommendedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    recommendedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const logisticsTrackingSchema = new Schema(
  {
    visaAssistance: {
      required: { type: Boolean, default: false },
      status: {
        type: String,
        enum: ['not_needed', 'pending_documents', 'invitation_letter_issued', 'visa_granted'],
        default: 'not_needed',
      },
      embassyCountry: { type: String, default: '' },
      notes: { type: String, default: '' },
    },
    accommodation: {
      required: { type: Boolean, default: false },
      status: {
        type: String,
        enum: ['not_needed', 'pending_options', 'options_shared', 'arranged'],
        default: 'not_needed',
      },
      propertySummary: { type: String, default: '' },
      checkInDate: { type: String, default: '' },
      checkOutDate: { type: String, default: '' },
      notes: { type: String, default: '' },
    },
    airportTransfers: {
      pickupRequired: { type: Boolean, default: false },
      dropoffRequired: { type: Boolean, default: false },
      status: {
        type: String,
        enum: ['not_needed', 'pending_flight_details', 'scheduled', 'completed'],
        default: 'not_needed',
      },
      flightNumber: { type: String, default: '' },
      arrivalTime: { type: String, default: '' },
      vehicleType: { type: String, default: '' },
      notes: { type: String, default: '' },
    },
    hospitalTransportation: {
      required: { type: Boolean, default: false },
      status: {
        type: String,
        enum: ['not_needed', 'scheduled', 'active'],
        default: 'not_needed',
      },
      notes: { type: String, default: '' },
    },
    sightseeing: {
      requested: { type: Boolean, default: false },
      medicallyCleared: { type: Boolean, default: false },
      status: {
        type: String,
        enum: ['not_requested', 'awaiting_clearance', 'arranged'],
        default: 'not_requested',
      },
      notes: { type: String, default: '' },
    },
  },
  { _id: false }
);

const medicalEnquirySchema = new Schema(
  {
    referenceId: { type: String, required: true, unique: true },
    pathway: { type: String, enum: ['known', 'guided'], required: true, index: true },
    patientName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    country: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    specialityId: { type: String, default: '' },
    treatmentId: { type: String, default: '' },
    hospitalId: { type: String, default: '' },
    doctorId: { type: String, default: '' },
    preferredSpecialityRef: { type: Schema.Types.ObjectId, ref: 'Speciality', default: null },
    preferredTreatmentRef: { type: Schema.Types.ObjectId, ref: 'Treatment', default: null },
    preferredHospitalRef: { type: Schema.Types.ObjectId, ref: 'Hospital', default: null },
    preferredDoctorRef: { type: Schema.Types.ObjectId, ref: 'Doctor', default: null },
    assignedCoordinatorId: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    recommendations: [recommendationSubSchema],
    logisticsTracking: { type: logisticsTrackingSchema, default: () => ({}) },
    bodyArea: { type: String, default: '' },
    preferredLocation: { type: String, default: '' },
    budgetRange: { type: String, default: '' },
    problemSummary: { type: String, required: true },
    medicalHistory: { type: String, default: '' },
    travelNeeds: { type: String, default: '' },
    privateDocuments: [
      {
        originalName: String,
        storageKey: String,
        mimeType: String,
        sizeBytes: Number,
      },
    ],
    status: {
      type: String,
      enum: MEDICAL_ENQUIRY_STATUSES,
      default: 'New Enquiry — Pending Coordinator Review',
      index: true,
    },
    coordinationLog: [
      {
        status: String,
        note: String,
        updatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
        updatedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const travelEnquirySchema = new Schema(
  {
    referenceId: { type: String, required: true, unique: true },
    travelerName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    destination: { type: String, required: true, trim: true },
    arrivalDate: { type: String, default: '' },
    departureDate: { type: String, default: '' },
    travelersCount: { type: Number, min: 1, max: 50, default: 1 },
    accommodationPreference: { type: String, default: '' },
    transportNeeds: { type: String, default: '' },
    sightseeingInterests: { type: String, default: '' },
    budget: { type: String, default: '' },
    assignedCoordinatorId: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    logisticsTracking: { type: logisticsTrackingSchema, default: () => ({}) },
    status: {
      type: String,
      enum: TRAVEL_ENQUIRY_STATUSES,
      default: 'Proposal Pending',
      index: true,
    },
    coordinationLog: [
      {
        status: String,
        note: String,
        updatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
        updatedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const quotationSchema = new Schema(
  {
    quoteRef: { type: String, required: true, unique: true },
    enquiryType: { type: String, enum: ['medical', 'travel'], required: true, index: true },
    medicalEnquiryId: { type: Schema.Types.ObjectId, ref: 'MedicalEnquiry', default: null, index: true },
    travelEnquiryId: { type: Schema.Types.ObjectId, ref: 'TravelEnquiry', default: null, index: true },
    enquiryReferenceId: { type: String, required: true, index: true },
    hospitalId: { type: Schema.Types.ObjectId, ref: 'Hospital', default: null },
    doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor', default: null },
    treatmentId: { type: Schema.Types.ObjectId, ref: 'Treatment', default: null },
    currency: { type: String, enum: ['INR', 'USD'], default: 'USD' },
    lineItems: [
      {
        category: {
          type: String,
          enum: [
            'treatment_estimate',
            'coordination_fee',
            'visa_assistance',
            'accommodation',
            'airport_transfers',
            'hospital_transfers',
            'intercity_transport',
            'sightseeing',
            'other',
          ],
          required: true,
        },
        description: { type: String, required: true, trim: true },
        quantity: { type: Number, min: 1, default: 1 },
        unitAmount: { type: Number, min: 0, required: true },
      },
    ],
    totalAmount: { type: Number, min: 0, required: true },
    advanceAllowed: { type: Boolean, default: true },
    advancePercentage: { type: Number, min: 10, max: 100, default: 25 },
    advanceAmount: { type: Number, min: 0, required: true },
    balanceAmount: { type: Number, min: 0, required: true },
    paidAmount: { type: Number, min: 0, default: 0 },
    remainingBalance: { type: Number, min: 0, default: null },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'advance_paid', 'partially_paid', 'fully_paid', 'partially_refunded', 'refunded'],
      default: 'unpaid',
      index: true,
    },
    validUntil: { type: Date, default: null },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['draft', 'sent_to_patient', 'accepted_by_patient', 'expired', 'cancelled'],
      default: 'draft',
      index: true,
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

const paymentTransactionSchema = new Schema(
  {
    transactionRef: { type: String, required: true, unique: true },
    quotationId: { type: Schema.Types.ObjectId, ref: 'Quotation', required: true, index: true },
    enquiryType: { type: String, enum: ['medical', 'travel'], required: true },
    medicalEnquiryId: { type: Schema.Types.ObjectId, ref: 'MedicalEnquiry', default: null },
    travelEnquiryId: { type: Schema.Types.ObjectId, ref: 'TravelEnquiry', default: null },
    enquiryReferenceId: { type: String, required: true, index: true },
    paymentKind: { type: String, enum: ['full', 'advance', 'balance'], required: true },
    currency: { type: String, enum: ['INR', 'USD'], required: true },
    amount: { type: Number, min: 0, required: true },
    amountSubunits: { type: Number, min: 100, required: true },
    razorpayOrderId: { type: String, required: true, unique: true },
    razorpayPaymentId: { type: String, default: '' },
    razorpaySignature: { type: String, default: '' },
    status: {
      type: String,
      enum: ['created', 'captured', 'failed', 'partially_refunded', 'refunded'],
      default: 'created',
      index: true,
    },
    refundedAmount: { type: Number, min: 0, default: 0 },
    verifiedVia: {
      type: String,
      enum: ['', 'checkout_signature', 'webhook', 'both'],
      default: '',
    },
    processedWebhookEventIds: [{ type: String }],
    failureReason: { type: String, default: '' },
    paidAt: { type: Date, default: null },
    auditTrail: [
      {
        action: { type: String, required: true },
        actorType: { type: String, enum: ['patient', 'coordinator', 'webhook', 'system'], default: 'system' },
        actorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
        note: { type: String, default: '' },
        timestamp: { type: Date, default: Date.now },
      },
    ],
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);
paymentTransactionSchema.index(
  { razorpayPaymentId: 1 },
  { unique: true, partialFilterExpression: { razorpayPaymentId: { $type: 'string', $ne: '' } } }
);

const invoiceSchema = new Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    paymentTransactionId: {
      type: Schema.Types.ObjectId,
      ref: 'PaymentTransaction',
      required: true,
      unique: true,
    },
    quotationId: { type: Schema.Types.ObjectId, ref: 'Quotation', required: true, index: true },
    enquiryType: { type: String, enum: ['medical', 'travel'], required: true },
    medicalEnquiryId: { type: Schema.Types.ObjectId, ref: 'MedicalEnquiry', default: null },
    travelEnquiryId: { type: Schema.Types.ObjectId, ref: 'TravelEnquiry', default: null },
    enquiryReferenceId: { type: String, required: true, index: true },
    quoteRef: { type: String, required: true, index: true },
    invoiceType: { type: String, enum: ['advance', 'full', 'balance'], required: true },
    customerDetails: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true, lowercase: true },
      phone: { type: String, default: '' },
      country: { type: String, default: '' },
    },
    lineItems: [
      {
        category: { type: String, required: true },
        description: { type: String, required: true },
        quantity: { type: Number, min: 1, default: 1 },
        unitAmount: { type: Number, min: 0, required: true },
      },
    ],
    currency: { type: String, enum: ['INR', 'USD'], required: true },
    quotationTotal: { type: Number, min: 0, required: true },
    amountPaid: { type: Number, min: 0, required: true },
    cumulativePaid: { type: Number, min: 0, required: true },
    outstandingBalance: { type: Number, min: 0, required: true },
    paymentReference: {
      transactionRef: { type: String, required: true },
      razorpayOrderId: { type: String, required: true },
      razorpayPaymentId: { type: String, default: '' },
      paidAt: { type: Date, default: null },
    },
    status: {
      type: String,
      enum: ['issued', 'void', 'partially_refunded', 'refunded'],
      default: 'issued',
      index: true,
    },
    issuedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const cancellationPolicySchema = new Schema(
  {
    key: {
      type: String,
      enum: ['default', 'medical', 'travel'],
      required: true,
      unique: true,
    },
    nonRefundableCoordinationFee: { type: Boolean, default: true },
    beforeConfirmationRefundPercent: { type: Number, min: 0, max: 100, default: 95 },
    afterConfirmationRefundPercent: { type: Number, min: 0, max: 100, default: 80 },
    withinNoticeWindowRefundPercent: { type: Number, min: 0, max: 100, default: 50 },
    postArrivalRefundPercent: { type: Number, min: 0, max: 100, default: 25 },
    agencyCancelledRefundPercent: { type: Number, min: 0, max: 100, default: 100 },
    noticeWindowHours: { type: Number, min: 1, max: 720, default: 48 },
    processingFeePercent: { type: Number, min: 0, max: 25, default: 2 },
    policySummary: {
      type: String,
      default:
        'Refunds depend on cancellation stage, non-refundable coordination/payment gateway processing charges, and confirmed bookings.',
    },
    isActive: { type: Boolean, default: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

const refundRequestSchema = new Schema(
  {
    refundRequestRef: { type: String, required: true, unique: true },
    quotationId: { type: Schema.Types.ObjectId, ref: 'Quotation', required: true, index: true },
    paymentTransactionId: {
      type: Schema.Types.ObjectId,
      ref: 'PaymentTransaction',
      required: true,
      index: true,
    },
    enquiryType: { type: String, enum: ['medical', 'travel'], required: true },
    medicalEnquiryId: { type: Schema.Types.ObjectId, ref: 'MedicalEnquiry', default: null },
    travelEnquiryId: { type: Schema.Types.ObjectId, ref: 'TravelEnquiry', default: null },
    enquiryReferenceId: { type: String, required: true, index: true },
    quoteRef: { type: String, required: true, index: true },
    requestedBy: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true, lowercase: true },
      phone: { type: String, default: '' },
      verifiedVia: { type: String, enum: ['reference_email', 'coordinator'], required: true },
    },
    cancellationStage: {
      type: String,
      enum: [
        'before_confirmation',
        'after_confirmation',
        'within_notice_window',
        'post_arrival',
        'agency_cancelled',
      ],
      required: true,
    },
    reasonCategory: {
      type: String,
      enum: [
        'schedule_change',
        'medical_advisory',
        'visa_delay',
        'travel_disruption',
        'duplicate_payment',
        'service_cancelled',
        'other',
      ],
      required: true,
    },
    reasonDetails: { type: String, required: true, trim: true },
    currency: { type: String, enum: ['INR', 'USD'], required: true },
    capturedAmount: { type: Number, min: 0, required: true },
    nonRefundableDeduction: { type: Number, min: 0, default: 0 },
    cancellationFeeAmount: { type: Number, min: 0, default: 0 },
    calculatedRefundableAmount: { type: Number, min: 0, required: true },
    approvedRefundAmount: { type: Number, min: 0, default: null },
    approvedRefundSubunits: { type: Number, min: 0, default: null },
    razorpayRefundId: { type: String, default: '' },
    processedWebhookEventIds: [{ type: String }],
    status: {
      type: String,
      enum: ['requested', 'under_review', 'approved', 'processing', 'refunded', 'rejected'],
      default: 'requested',
      index: true,
    },
    policySnapshot: {
      policyKey: String,
      stageRefundPercent: Number,
      processingFeePercent: Number,
      nonRefundableCoordinationFee: Boolean,
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
    reviewNotes: { type: String, default: '' },
    rejectionReason: { type: String, default: '' },
    failureReason: { type: String, default: '' },
    refundedAt: { type: Date, default: null },
    auditTrail: [
      {
        action: { type: String, required: true },
        fromStatus: { type: String, default: '' },
        toStatus: { type: String, default: '' },
        actorType: {
          type: String,
          enum: ['patient', 'coordinator', 'webhook', 'system'],
          default: 'system',
        },
        actorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
        note: { type: String, default: '' },
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);
refundRequestSchema.index(
  { razorpayRefundId: 1 },
  { unique: true, partialFilterExpression: { razorpayRefundId: { $type: 'string', $ne: '' } } }
);

const bookingSchema = new Schema(
  {
    bookingRef: { type: String, required: true, unique: true },
    enquiryRef: { type: String, required: true },
    quotationId: { type: Schema.Types.ObjectId, ref: 'Quotation', default: null },
    track: { type: String, enum: ['Only Travel Logistics', 'Medical + Travel Logistics'] },
    hospitalConfirmed: { type: Boolean, default: false },
    stage: { type: String, default: 'Hospital Coordination Pending Confirmation' },
    advancePercentage: { type: Number, default: 25 },
    totalAmount: Number,
    currency: { type: String, default: 'INR' },
    paymentMilestones: [
      {
        kind: { type: String, enum: ['advance', 'full', 'balance'] },
        amount: Number,
        status: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
        gatewayOrderId: String,
        gatewayPaymentId: String,
        webhookVerified: { type: Boolean, default: false },
        paidAt: Date,
      },
    ],
  },
  { timestamps: true }
);

const refreshTokenSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    familyId: { type: String, required: true, index: true },
    expiresAt: { type: Date, required: true, index: true },
    revokedAt: { type: Date, default: null },
    revokedReason: { type: String, default: '' },
    replacedByTokenHash: { type: String, default: '' },
    createdByIp: { type: String, default: '' },
    userAgent: { type: String, default: '' },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
export const Speciality = mongoose.model('Speciality', specialitySchema);
export const Treatment = mongoose.model('Treatment', treatmentSchema);
export const Hospital = mongoose.model('Hospital', hospitalSchema);
export const Doctor = mongoose.model('Doctor', doctorSchema);
export const WaitingPeriod = mongoose.model('WaitingPeriod', waitingPeriodSchema);
export const Destination = mongoose.model('Destination', destinationSchema);
export const TravelPackage = mongoose.model('TravelPackage', travelPackageSchema);
export const MedicalEnquiry = mongoose.model('MedicalEnquiry', medicalEnquirySchema);
export const TravelEnquiry = mongoose.model('TravelEnquiry', travelEnquirySchema);
export const Quotation = mongoose.model('Quotation', quotationSchema);
export const PaymentTransaction = mongoose.model('PaymentTransaction', paymentTransactionSchema);
export const Invoice = mongoose.model('Invoice', invoiceSchema);
export const CancellationPolicy = mongoose.model('CancellationPolicy', cancellationPolicySchema);
export const RefundRequest = mongoose.model('RefundRequest', refundRequestSchema);
export const Booking = mongoose.model('Booking', bookingSchema);
export const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);
