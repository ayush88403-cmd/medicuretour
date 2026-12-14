import mongoose from 'mongoose';

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['super_admin', 'content_editor', 'medical_coordinator', 'travel_coordinator'],
      default: 'content_editor',
    },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const mediaAssetSchema = new Schema(
  {
    title: { type: String, required: true },
    folder: { type: String, default: 'general', index: true },
    url: { type: String, required: true },
    mobileUrl: { type: String },
    fallbackUrl: { type: String },
    alt: { type: String, default: '' },
    attribution: { type: String, default: '' },
    license: { type: String, default: '' },
    isPlaceholder: { type: Boolean, default: false },
    assignedTo: [{ type: String }],
  },
  { timestamps: true }
);

const pageContentSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    seoTitle: { type: String },
    seoDescription: { type: String },
    heroMediaId: { type: Schema.Types.ObjectId, ref: 'MediaAsset' },
    draftPayload: { type: Schema.Types.Mixed },
    publishedPayload: { type: Schema.Types.Mixed },
    sections: [
      {
        sectionKey: String,
        title: String,
        visible: { type: Boolean, default: true },
        order: { type: Number, default: 0 },
        backgroundMediaId: { type: Schema.Types.ObjectId, ref: 'MediaAsset' },
      },
    ],
  },
  { timestamps: true }
);

const specialitySchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    bodyArea: { type: String },
    icon: { type: String, default: 'stethoscope' },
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
    mediaId: { type: Schema.Types.ObjectId, ref: 'MediaAsset' },
    galleryMediaIds: [{ type: Schema.Types.ObjectId, ref: 'MediaAsset' }],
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
    mediaId: { type: Schema.Types.ObjectId, ref: 'MediaAsset' },
    treatmentIds: [{ type: Schema.Types.ObjectId, ref: 'Treatment' }],
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

/**
 * Independent Hospital + Treatment Estimated Waiting Period model.
 */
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
    mediaId: { type: Schema.Types.ObjectId, ref: 'MediaAsset' },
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
    mediaId: { type: Schema.Types.ObjectId, ref: 'MediaAsset' },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const medicalEnquirySchema = new Schema(
  {
    referenceId: { type: String, required: true, unique: true },
    pathway: { type: String, enum: ['known', 'guided'], required: true },
    patientName: { type: String, required: true },
    email: { type: String, required: true },
    country: { type: String, required: true },
    phone: { type: String, required: true },
    specialityId: String,
    treatmentId: String,
    hospitalId: String,
    doctorId: String,
    bodyArea: String,
    preferredLocation: String,
    budgetRange: String,
    problemSummary: { type: String, required: true },
    medicalHistory: String,
    travelNeeds: String,
    // Private document storage metadata — never exposed via public URLs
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
      enum: [
        'New Enquiry — Pending Coordinator Review',
        'Under Coordinator Review',
        'Hospital Options Shared With Patient',
        'Availability Confirmed',
        'Archived',
      ],
      default: 'New Enquiry — Pending Coordinator Review',
    },
  },
  { timestamps: true }
);

const travelEnquirySchema = new Schema(
  {
    referenceId: { type: String, required: true, unique: true },
    travelerName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    destination: { type: String, required: true },
    arrivalDate: String,
    departureDate: String,
    travelersCount: Number,
    accommodationPreference: String,
    transportNeeds: String,
    sightseeingInterests: String,
    budget: String,
    status: { type: String, default: 'Proposal Pending' },
  },
  { timestamps: true }
);

const bookingSchema = new Schema(
  {
    bookingRef: { type: String, required: true, unique: true },
    enquiryRef: { type: String, required: true },
    track: { type: String, enum: ['Only Travel Logistics', 'Medical + Travel Logistics'] },
    hospitalConfirmed: { type: Boolean, default: false },
    stage: { type: String, default: 'Hospital Coordination Pending Confirmation' },
    advancePercentage: { type: Number, default: 25 },
    totalAmount: Number,
    currency: { type: String, default: 'USD' },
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

const auditLogSchema = new Schema(
  {
    actorEmail: String,
    actorRole: String,
    action: String,
    entityType: String,
    entityId: String,
  },
  { timestamps: true }
);

const siteSettingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    value: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
export const MediaAsset = mongoose.model('MediaAsset', mediaAssetSchema);
export const PageContent = mongoose.model('PageContent', pageContentSchema);
export const Speciality = mongoose.model('Speciality', specialitySchema);
export const Treatment = mongoose.model('Treatment', treatmentSchema);
export const Hospital = mongoose.model('Hospital', hospitalSchema);
export const Doctor = mongoose.model('Doctor', doctorSchema);
export const WaitingPeriod = mongoose.model('WaitingPeriod', waitingPeriodSchema);
export const Destination = mongoose.model('Destination', destinationSchema);
export const TravelPackage = mongoose.model('TravelPackage', travelPackageSchema);
export const MedicalEnquiry = mongoose.model('MedicalEnquiry', medicalEnquirySchema);
export const TravelEnquiry = mongoose.model('TravelEnquiry', travelEnquirySchema);
export const Booking = mongoose.model('Booking', bookingSchema);
export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
export const SiteSetting = mongoose.model('SiteSetting', siteSettingSchema);
