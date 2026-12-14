import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { MedicalEnquiry, TravelEnquiry } from '../models/index.js';
import { cleanupUploadedFiles } from '../services/storageService.js';
import { medicalEnquirySchema } from '../validators/enquiryValidator.js';

function createRefCode(prefix) {
  const randomSuffix = crypto.randomInt(100000, 999999);
  return `${prefix}-${Date.now().toString().slice(-6)}${randomSuffix}`;
}

function asObjectIdOrNull(value) {
  return value && mongoose.isValidObjectId(value) ? value : null;
}

export async function createMedicalEnquiry(req, res, next) {
  try {
    const parsed = medicalEnquirySchema.safeParse(req.body);
    if (!parsed.success) {
      await cleanupUploadedFiles(req.files);
      return res.status(400).json({
        message: 'Medical enquiry validation failed',
        errors: parsed.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      });
    }

    const data = parsed.data;
    const referenceId = createRefCode('MED');
    const privateDocuments = (req.files || []).map((file) => ({
      originalName: file.originalname,
      storageKey: file.filename,
      mimeType: file.mimetype,
      sizeBytes: file.size,
    }));

    const countryLabel = data.city ? `${data.city}, ${data.country}` : data.country;

    const created = await MedicalEnquiry.create({
      referenceId,
      pathway: data.pathway,
      patientName: data.patientName,
      email: data.email,
      country: countryLabel,
      phone: data.phone,
      specialityId: data.specialityId,
      treatmentId: data.treatmentId,
      hospitalId: data.hospitalId,
      doctorId: data.doctorId,
      preferredSpecialityRef: asObjectIdOrNull(data.specialityId),
      preferredTreatmentRef: asObjectIdOrNull(data.treatmentId),
      preferredHospitalRef: asObjectIdOrNull(data.hospitalId),
      preferredDoctorRef: asObjectIdOrNull(data.doctorId),
      bodyArea: data.bodyArea,
      preferredLocation: data.preferredLocation,
      budgetRange: data.budgetRange,
      problemSummary: data.problemSummary,
      medicalHistory: data.medicalHistory,
      travelNeeds: data.travelNeeds,
      privateDocuments,
    });

    return res.status(201).json({
      ok: true,
      referenceId: created.referenceId,
      receivedAt: created.createdAt,
    });
  } catch (err) {
    await cleanupUploadedFiles(req.files);
    return next(err);
  }
}

export async function createTravelEnquiry(req, res, next) {
  try {
    const data = req.body;
    const referenceId = createRefCode('TRV');

    const created = await TravelEnquiry.create({
      referenceId,
      travelerName: data.travelerName,
      email: data.email,
      phone: data.phone,
      destination: data.destination,
      arrivalDate: data.arrivalDate,
      departureDate: data.departureDate,
      travelersCount: data.travelersCount,
      accommodationPreference: data.accommodationPreference,
      transportNeeds: data.transportNeeds,
      sightseeingInterests: data.sightseeingInterests,
      budget: data.budget,
    });

    return res.status(201).json({
      ok: true,
      referenceId: created.referenceId,
      receivedAt: created.createdAt,
    });
  } catch (err) {
    return next(err);
  }
}

export async function createGeneralInquiry(req, res, next) {
  try {
    const data = req.body;
    const referenceId = createRefCode('MT');

    if (data.serviceType === 'Only Travel Logistics') {
      await TravelEnquiry.create({
        referenceId,
        travelerName: data.fullName,
        email: data.email,
        phone: data.phone,
        destination: 'India General',
        sightseeingInterests: data.notes,
      });
    } else {
      await MedicalEnquiry.create({
        referenceId,
        pathway: 'guided',
        patientName: data.fullName,
        email: data.email,
        country: data.country || 'Not specified',
        phone: data.phone,
        problemSummary: data.notes,
      });
    }

    return res.status(201).json({ ok: true, referenceId });
  } catch (err) {
    return next(err);
  }
}
