import crypto from 'node:crypto';
import {
  Doctor,
  Hospital,
  MedicalEnquiry,
  Quotation,
  TravelEnquiry,
  Treatment,
  User,
  WaitingPeriod,
} from '../models/index.js';

export const MEDICAL_STATUS_TRANSITIONS = {
  'New Enquiry — Pending Coordinator Review': [
    'Under Coordinator Review',
    'Hospital Options Shared With Patient',
    'Cancelled',
    'Archived',
  ],
  'Under Coordinator Review': [
    'Hospital Options Shared With Patient',
    'Availability Confirmed',
    'Quotation Issued',
    'Cancelled',
    'Archived',
  ],
  'Hospital Options Shared With Patient': [
    'Under Coordinator Review',
    'Availability Confirmed',
    'Quotation Issued',
    'Cancelled',
    'Archived',
  ],
  'Availability Confirmed': ['Quotation Issued', 'Cancelled', 'Archived'],
  'Quotation Issued': ['Availability Confirmed', 'Cancelled', 'Archived'],
  Cancelled: ['Archived'],
  Archived: [],
};

export const TRAVEL_STATUS_TRANSITIONS = {
  'Proposal Pending': ['Under Coordinator Review', 'Quotation Issued', 'Cancelled', 'Archived'],
  'Under Coordinator Review': ['Quotation Issued', 'Confirmed', 'Cancelled', 'Archived'],
  'Quotation Issued': ['Confirmed', 'Under Coordinator Review', 'Cancelled', 'Archived'],
  Confirmed: ['Cancelled', 'Archived'],
  Cancelled: ['Archived'],
  Archived: [],
};

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function validateStatusTransition(currentStatus, nextStatus, transitionsMap) {
  if (currentStatus === nextStatus) {
    return true;
  }
  const allowed = transitionsMap[currentStatus] || [];
  if (!allowed.includes(nextStatus)) {
    throw createHttpError(
      400,
      `Invalid status transition from "${currentStatus}" to "${nextStatus}". Allowed: ${
        allowed.length ? allowed.join(', ') : 'none (terminal state)'
      }`
    );
  }
  return true;
}

export function calculateQuotationTotals({
  lineItems = [],
  advanceAllowed = true,
  advancePercentage = 25,
}) {
  const rawTotal = lineItems.reduce(
    (sum, item) => sum + Number(item.quantity || 1) * Number(item.unitAmount || 0),
    0
  );
  const totalAmount = Math.round(rawTotal * 100) / 100;
  const effectivePct = advanceAllowed ? Number(advancePercentage) : 100;
  const advanceAmount = Math.round(((totalAmount * effectivePct) / 100) * 100) / 100;
  const balanceAmount = Math.round((totalAmount - advanceAmount) * 100) / 100;

  return { totalAmount, advanceAmount, balanceAmount };
}

export async function listMedicalEnquiries({
  page = 1,
  limit = 20,
  status,
  pathway,
  search,
  assignedCoordinatorId,
}) {
  const filter = {};
  if (status) filter.status = status;
  if (pathway) filter.pathway = pathway;
  if (assignedCoordinatorId) filter.assignedCoordinatorId = assignedCoordinatorId;
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { referenceId: regex },
      { patientName: regex },
      { country: regex },
      { email: regex },
    ];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    MedicalEnquiry.find(filter)
      .select('-privateDocuments.storageKey')
      .populate('assignedCoordinatorId', 'name email role')
      .populate('preferredHospitalRef', 'name city location')
      .populate('preferredDoctorRef', 'name location')
      .populate('preferredTreatmentRef', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    MedicalEnquiry.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getMedicalEnquiryById(id) {
  const enquiry = await MedicalEnquiry.findById(id)
    .select('-privateDocuments.storageKey')
    .populate('assignedCoordinatorId', 'name email role')
    .populate('preferredSpecialityRef', 'name slug')
    .populate('preferredTreatmentRef', 'name slug')
    .populate('preferredHospitalRef', 'name city location')
    .populate('preferredDoctorRef', 'name location qualifications')
    .populate('recommendations.hospitalId', 'name city location')
    .populate('recommendations.doctorId', 'name location qualifications')
    .populate('recommendations.treatmentId', 'name slug')
    .lean();

  if (!enquiry) throw createHttpError(404, 'Medical enquiry not found');

  const quotations = await Quotation.find({ medicalEnquiryId: enquiry._id })
    .sort({ createdAt: -1 })
    .lean();

  return { ...enquiry, quotations };
}

export async function updateMedicalEnquiryStatus({ id, status, note, coordinatorId }) {
  const enquiry = await MedicalEnquiry.findById(id);
  if (!enquiry) throw createHttpError(404, 'Medical enquiry not found');

  validateStatusTransition(enquiry.status, status, MEDICAL_STATUS_TRANSITIONS);

  enquiry.status = status;
  enquiry.coordinationLog.push({
    status,
    note: note || '',
    updatedBy: coordinatorId,
    updatedAt: new Date(),
  });
  await enquiry.save();

  return enquiry.toObject();
}

export async function assignMedicalRecommendations({ id, payload, coordinatorId }) {
  const enquiry = await MedicalEnquiry.findById(id);
  if (!enquiry) throw createHttpError(404, 'Medical enquiry not found');

  if (payload.assignedCoordinatorId !== undefined) {
    if (payload.assignedCoordinatorId) {
      const coord = await User.findOne({ _id: payload.assignedCoordinatorId, active: true }).lean();
      if (!coord) throw createHttpError(400, 'Assigned coordinator account not found or inactive');
    }
    enquiry.assignedCoordinatorId = payload.assignedCoordinatorId || null;
  }

  if (payload.preferredHospitalRef !== undefined) {
    if (payload.preferredHospitalRef) {
      const hosp = await Hospital.findById(payload.preferredHospitalRef).lean();
      if (!hosp) throw createHttpError(400, 'Preferred hospital reference not found');
    }
    enquiry.preferredHospitalRef = payload.preferredHospitalRef || null;
  }

  if (payload.preferredDoctorRef !== undefined) {
    if (payload.preferredDoctorRef) {
      const doc = await Doctor.findById(payload.preferredDoctorRef).lean();
      if (!doc) throw createHttpError(400, 'Preferred doctor reference not found');
    }
    enquiry.preferredDoctorRef = payload.preferredDoctorRef || null;
  }

  if (payload.preferredTreatmentRef !== undefined) {
    if (payload.preferredTreatmentRef) {
      const treat = await Treatment.findById(payload.preferredTreatmentRef).lean();
      if (!treat) throw createHttpError(400, 'Preferred treatment reference not found');
    }
    enquiry.preferredTreatmentRef = payload.preferredTreatmentRef || null;
  }

  if (Array.isArray(payload.recommendations)) {
    const resolvedRecs = [];
    for (const rec of payload.recommendations) {
      const hospital = await Hospital.findById(rec.hospitalId).lean();
      if (!hospital) throw createHttpError(400, `Hospital ${rec.hospitalId} not found`);

      if (rec.doctorId) {
        const doctor = await Doctor.findById(rec.doctorId).lean();
        if (!doctor) throw createHttpError(400, `Doctor ${rec.doctorId} not found`);
      }

      if (rec.treatmentId) {
        const treatment = await Treatment.findById(rec.treatmentId).lean();
        if (!treatment) throw createHttpError(400, `Treatment ${rec.treatmentId} not found`);
      }

      let estimatedWait = rec.estimatedWaitingPeriod || '';
      if (!estimatedWait && rec.treatmentId) {
        const waitRecord = await WaitingPeriod.findOne({
          hospitalId: rec.hospitalId,
          treatmentId: rec.treatmentId,
          published: true,
        }).lean();
        if (waitRecord) estimatedWait = waitRecord.estimatedWait;
      }

      resolvedRecs.push({
        hospitalId: rec.hospitalId,
        doctorId: rec.doctorId || null,
        treatmentId: rec.treatmentId || null,
        estimatedWaitingPeriod: estimatedWait,
        coordinatorNotes: rec.coordinatorNotes || '',
        recommendedBy: coordinatorId,
        recommendedAt: new Date(),
      });
    }

    enquiry.recommendations = resolvedRecs;
    enquiry.coordinationLog.push({
      status: enquiry.status,
      note: `Updated ${resolvedRecs.length} hospital/doctor recommendation(s)`,
      updatedBy: coordinatorId,
      updatedAt: new Date(),
    });
  }

  await enquiry.save();
  return getMedicalEnquiryById(enquiry._id);
}

function mergeLogistics(existing = {}, updates = {}, { enforceMedicalClearance = false } = {}) {
  const merged = {
    visaAssistance: { ...(existing.visaAssistance || {}), ...(updates.visaAssistance || {}) },
    accommodation: { ...(existing.accommodation || {}), ...(updates.accommodation || {}) },
    airportTransfers: { ...(existing.airportTransfers || {}), ...(updates.airportTransfers || {}) },
    hospitalTransportation: {
      ...(existing.hospitalTransportation || {}),
      ...(updates.hospitalTransportation || {}),
    },
    sightseeing: { ...(existing.sightseeing || {}), ...(updates.sightseeing || {}) },
  };

  if (
    enforceMedicalClearance &&
    merged.sightseeing.status === 'arranged' &&
    !merged.sightseeing.medicallyCleared
  ) {
    throw createHttpError(
      400,
      'Sightseeing cannot be marked "arranged" for medical patients before medicallyCleared is true.'
    );
  }

  return merged;
}

export async function updateMedicalLogistics({ id, updates, coordinatorId }) {
  const enquiry = await MedicalEnquiry.findById(id);
  if (!enquiry) throw createHttpError(404, 'Medical enquiry not found');

  const current = enquiry.logisticsTracking ? enquiry.logisticsTracking.toObject() : {};
  enquiry.logisticsTracking = mergeLogistics(current, updates, { enforceMedicalClearance: true });
  enquiry.coordinationLog.push({
    status: enquiry.status,
    note: 'Updated visa & travel logistics tracking',
    updatedBy: coordinatorId,
    updatedAt: new Date(),
  });
  await enquiry.save();

  return enquiry.toObject();
}

export async function listTravelEnquiries({
  page = 1,
  limit = 20,
  status,
  search,
  assignedCoordinatorId,
}) {
  const filter = {};
  if (status) filter.status = status;
  if (assignedCoordinatorId) filter.assignedCoordinatorId = assignedCoordinatorId;
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ referenceId: regex }, { travelerName: regex }, { destination: regex }, { email: regex }];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    TravelEnquiry.find(filter)
      .populate('assignedCoordinatorId', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    TravelEnquiry.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getTravelEnquiryById(id) {
  const enquiry = await TravelEnquiry.findById(id)
    .populate('assignedCoordinatorId', 'name email role')
    .lean();

  if (!enquiry) throw createHttpError(404, 'Travel enquiry not found');

  const quotations = await Quotation.find({ travelEnquiryId: enquiry._id })
    .sort({ createdAt: -1 })
    .lean();

  return { ...enquiry, quotations };
}

export async function updateTravelEnquiryStatus({ id, status, note, coordinatorId }) {
  const enquiry = await TravelEnquiry.findById(id);
  if (!enquiry) throw createHttpError(404, 'Travel enquiry not found');

  validateStatusTransition(enquiry.status, status, TRAVEL_STATUS_TRANSITIONS);

  enquiry.status = status;
  enquiry.coordinationLog.push({
    status,
    note: note || '',
    updatedBy: coordinatorId,
    updatedAt: new Date(),
  });
  await enquiry.save();

  return enquiry.toObject();
}

export async function updateTravelLogistics({ id, updates, coordinatorId }) {
  const enquiry = await TravelEnquiry.findById(id);
  if (!enquiry) throw createHttpError(404, 'Travel enquiry not found');

  const current = enquiry.logisticsTracking ? enquiry.logisticsTracking.toObject() : {};
  enquiry.logisticsTracking = mergeLogistics(current, updates, { enforceMedicalClearance: false });
  enquiry.coordinationLog.push({
    status: enquiry.status,
    note: 'Updated travel logistics tracking',
    updatedBy: coordinatorId,
    updatedAt: new Date(),
  });
  await enquiry.save();

  return enquiry.toObject();
}

export async function createQuotation({ payload, coordinatorId }) {
  let medicalEnquiry = null;
  let travelEnquiry = null;

  if (payload.enquiryType === 'medical') {
    medicalEnquiry = await MedicalEnquiry.findById(payload.enquiryId);
    if (!medicalEnquiry) throw createHttpError(404, 'Referenced medical enquiry not found');
  } else {
    travelEnquiry = await TravelEnquiry.findById(payload.enquiryId);
    if (!travelEnquiry) throw createHttpError(404, 'Referenced travel enquiry not found');
  }

  if (payload.hospitalId) {
    const hospital = await Hospital.findById(payload.hospitalId).lean();
    if (!hospital) throw createHttpError(400, 'Referenced hospital not found');
  }
  if (payload.doctorId) {
    const doctor = await Doctor.findById(payload.doctorId).lean();
    if (!doctor) throw createHttpError(400, 'Referenced doctor not found');
  }
  if (payload.treatmentId) {
    const treatment = await Treatment.findById(payload.treatmentId).lean();
    if (!treatment) throw createHttpError(400, 'Referenced treatment not found');
  }

  const totals = calculateQuotationTotals({
    lineItems: payload.lineItems,
    advanceAllowed: payload.advanceAllowed,
    advancePercentage: payload.advancePercentage,
  });

  const quoteRef = `QT-${Date.now().toString().slice(-6)}${crypto.randomInt(1000, 9999)}`;
  const parentEnquiry = medicalEnquiry || travelEnquiry;

  const created = await Quotation.create({
    quoteRef,
    enquiryType: payload.enquiryType,
    medicalEnquiryId: medicalEnquiry ? medicalEnquiry._id : null,
    travelEnquiryId: travelEnquiry ? travelEnquiry._id : null,
    enquiryReferenceId: parentEnquiry.referenceId,
    hospitalId: payload.hospitalId || null,
    doctorId: payload.doctorId || null,
    treatmentId: payload.treatmentId || null,
    currency: payload.currency,
    lineItems: payload.lineItems,
    ...totals,
    paidAmount: 0,
    remainingBalance: totals.totalAmount,
    paymentStatus: 'unpaid',
    advanceAllowed: payload.advanceAllowed,
    advancePercentage: payload.advanceAllowed ? payload.advancePercentage : 100,
    validUntil: payload.validUntil ? new Date(payload.validUntil) : null,
    notes: payload.notes || '',
    status: payload.status,
    createdBy: coordinatorId,
  });

  if (payload.status === 'sent_to_patient' && parentEnquiry.status !== 'Quotation Issued') {
    parentEnquiry.status = 'Quotation Issued';
    parentEnquiry.coordinationLog.push({
      status: 'Quotation Issued',
      note: `Issued quotation ${quoteRef}`,
      updatedBy: coordinatorId,
      updatedAt: new Date(),
    });
    await parentEnquiry.save();
  }

  return created.toObject();
}

export async function listQuotations({
  page = 1,
  limit = 20,
  enquiryType,
  status,
  enquiryReferenceId,
}) {
  const filter = {};
  if (enquiryType) filter.enquiryType = enquiryType;
  if (status) filter.status = status;
  if (enquiryReferenceId) filter.enquiryReferenceId = enquiryReferenceId;

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Quotation.find(filter)
      .populate('hospitalId', 'name city')
      .populate('doctorId', 'name')
      .populate('treatmentId', 'name')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Quotation.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getQuotationById(id) {
  const quote = await Quotation.findById(id)
    .populate('medicalEnquiryId', 'referenceId patientName email country status')
    .populate('travelEnquiryId', 'referenceId travelerName email destination status')
    .populate('hospitalId', 'name city location')
    .populate('doctorId', 'name qualifications')
    .populate('treatmentId', 'name slug')
    .populate('createdBy', 'name email')
    .lean();

  if (!quote) throw createHttpError(404, 'Quotation not found');
  return quote;
}

export async function updateQuotation({ id, payload, coordinatorId }) {
  const quote = await Quotation.findById(id);
  if (!quote) throw createHttpError(404, 'Quotation not found');

  if (payload.hospitalId !== undefined) quote.hospitalId = payload.hospitalId || null;
  if (payload.doctorId !== undefined) quote.doctorId = payload.doctorId || null;
  if (payload.treatmentId !== undefined) quote.treatmentId = payload.treatmentId || null;
  if (payload.currency !== undefined) quote.currency = payload.currency;
  if (payload.lineItems !== undefined) quote.lineItems = payload.lineItems;
  if (payload.advanceAllowed !== undefined) quote.advanceAllowed = payload.advanceAllowed;
  if (payload.advancePercentage !== undefined) quote.advancePercentage = payload.advancePercentage;
  if (payload.validUntil !== undefined) {
    quote.validUntil = payload.validUntil ? new Date(payload.validUntil) : null;
  }
  if (payload.notes !== undefined) quote.notes = payload.notes;
  if (payload.status !== undefined) quote.status = payload.status;

  const totals = calculateQuotationTotals({
    lineItems: quote.lineItems,
    advanceAllowed: quote.advanceAllowed,
    advancePercentage: quote.advancePercentage,
  });
  quote.totalAmount = totals.totalAmount;
  quote.advanceAmount = totals.advanceAmount;
  quote.balanceAmount = totals.balanceAmount;
  quote.remainingBalance = Math.max(0, Math.round((totals.totalAmount - (quote.paidAmount || 0)) * 100) / 100);
  quote.updatedBy = coordinatorId;

  await quote.save();
  return getQuotationById(quote._id);
}
