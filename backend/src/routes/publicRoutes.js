import express from 'express';
import {
  Destination,
  Doctor,
  Hospital,
  MediaAsset,
  MedicalEnquiry,
  PageContent,
  SiteSetting,
  Speciality,
  TravelEnquiry,
  TravelPackage,
  Treatment,
  WaitingPeriod,
} from '../models/index.js';
import { uploadPrivateMedicalDocs } from '../services/storageService.js';

const router = express.Router();

router.get('/cms/bootstrap', async (_req, res, next) => {
  try {
    const [
      mediaLibrary,
      pages,
      specialities,
      treatments,
      hospitals,
      doctors,
      waitingPeriods,
      destinations,
      travelPackages,
      settings,
    ] = await Promise.all([
      MediaAsset.find().lean(),
      PageContent.find({ status: 'published' }).lean(),
      Speciality.find({ published: true }).lean(),
      Treatment.find({ published: true }).lean(),
      Hospital.find({ published: true }).lean(),
      Doctor.find({ published: true }).lean(),
      WaitingPeriod.find({ published: true }).lean(),
      Destination.find({ published: true }).lean(),
      TravelPackage.find({ published: true }).lean(),
      SiteSetting.find().lean(),
    ]);

    res.json({
      mediaLibrary,
      pages,
      medical: { specialities, treatments, hospitals, doctors, waitingPeriods },
      travel: { destinations, travelPackages },
      settings,
    });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/medical-enquiries',
  uploadPrivateMedicalDocs.array('medicalDocuments', 6),
  async (req, res, next) => {
    try {
      const referenceId = `MED-${Date.now()}`;
      const privateDocuments = (req.files || []).map((file) => ({
        originalName: file.originalname,
        storageKey: file.filename,
        mimeType: file.mimetype,
        sizeBytes: file.size,
      }));

      const created = await MedicalEnquiry.create({
        referenceId,
        pathway: req.body.pathway === 'guided' ? 'guided' : 'known',
        patientName: req.body.patientName,
        email: req.body.email,
        country: req.body.country,
        phone: req.body.phone,
        specialityId: req.body.specialityId || '',
        treatmentId: req.body.treatmentId || '',
        hospitalId: req.body.hospitalId || '',
        doctorId: req.body.doctorId || '',
        bodyArea: req.body.bodyArea || '',
        preferredLocation: req.body.preferredLocation || '',
        budgetRange: req.body.budgetRange || '',
        problemSummary: req.body.problemSummary,
        medicalHistory: req.body.medicalHistory || '',
        travelNeeds: req.body.travelNeeds || '',
        privateDocuments,
      });

      res.status(201).json({
        ok: true,
        referenceId: created.referenceId,
        receivedAt: created.createdAt,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post('/travel-enquiries', async (req, res, next) => {
  try {
    const referenceId = `TRV-${Date.now()}`;
    const created = await TravelEnquiry.create({
      referenceId,
      ...req.body,
    });
    res.status(201).json({
      ok: true,
      referenceId: created.referenceId,
      receivedAt: created.createdAt,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/inquiries', async (req, res, next) => {
  try {
    const referenceId = `MT-${Date.now()}`;
    if (req.body.serviceType === 'Only Travel Logistics') {
      await TravelEnquiry.create({
        referenceId,
        travelerName: req.body.fullName,
        email: req.body.email,
        phone: req.body.phone,
        destination: 'India General',
        sightseeingInterests: req.body.notes,
      });
    } else {
      await MedicalEnquiry.create({
        referenceId,
        pathway: 'guided',
        patientName: req.body.fullName,
        email: req.body.email,
        country: req.body.country,
        phone: req.body.phone,
        problemSummary: req.body.notes,
      });
    }
    res.status(201).json({ ok: true, referenceId });
  } catch (err) {
    next(err);
  }
});

export default router;
