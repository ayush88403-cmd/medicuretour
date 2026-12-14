import {
  Destination,
  Doctor,
  Hospital,
  Speciality,
  TravelPackage,
  Treatment,
  WaitingPeriod,
} from '../models/index.js';
import * as coordinationService from '../services/coordinationService.js';

export async function listMedicalEnquiries(req, res, next) {
  try {
    const result = await coordinationService.listMedicalEnquiries(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getMedicalEnquiry(req, res, next) {
  try {
    const enquiry = await coordinationService.getMedicalEnquiryById(req.params.id);
    res.json(enquiry);
  } catch (err) {
    next(err);
  }
}

export async function updateMedicalEnquiryStatus(req, res, next) {
  try {
    const updated = await coordinationService.updateMedicalEnquiryStatus({
      id: req.params.id,
      status: req.body.status,
      note: req.body.note,
      coordinatorId: req.user.sub,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function assignMedicalRecommendations(req, res, next) {
  try {
    const updated = await coordinationService.assignMedicalRecommendations({
      id: req.params.id,
      payload: req.body,
      coordinatorId: req.user.sub,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function updateMedicalLogistics(req, res, next) {
  try {
    const updated = await coordinationService.updateMedicalLogistics({
      id: req.params.id,
      updates: req.body,
      coordinatorId: req.user.sub,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function listTravelEnquiries(req, res, next) {
  try {
    const result = await coordinationService.listTravelEnquiries(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getTravelEnquiry(req, res, next) {
  try {
    const enquiry = await coordinationService.getTravelEnquiryById(req.params.id);
    res.json(enquiry);
  } catch (err) {
    next(err);
  }
}

export async function updateTravelEnquiryStatus(req, res, next) {
  try {
    const updated = await coordinationService.updateTravelEnquiryStatus({
      id: req.params.id,
      status: req.body.status,
      note: req.body.note,
      coordinatorId: req.user.sub,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function updateTravelLogistics(req, res, next) {
  try {
    const updated = await coordinationService.updateTravelLogistics({
      id: req.params.id,
      updates: req.body,
      coordinatorId: req.user.sub,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function listQuotations(req, res, next) {
  try {
    const result = await coordinationService.listQuotations(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getQuotation(req, res, next) {
  try {
    const quote = await coordinationService.getQuotationById(req.params.id);
    res.json(quote);
  } catch (err) {
    next(err);
  }
}

export async function createQuotation(req, res, next) {
  try {
    const quote = await coordinationService.createQuotation({
      payload: req.body,
      coordinatorId: req.user.sub,
    });
    res.status(201).json(quote);
  } catch (err) {
    next(err);
  }
}

export async function updateQuotation(req, res, next) {
  try {
    const quote = await coordinationService.updateQuotation({
      id: req.params.id,
      payload: req.body,
      coordinatorId: req.user.sub,
    });
    res.json(quote);
  } catch (err) {
    next(err);
  }
}

// Preserved Catalog Endpoints
export async function createHospital(req, res, next) {
  try {
    const doc = await Hospital.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
}

export async function updateHospital(req, res, next) {
  try {
    const doc = await Hospital.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!doc) return res.status(404).json({ message: 'Hospital not found' });
    return res.json(doc);
  } catch (err) {
    return next(err);
  }
}

export async function createDoctor(req, res, next) {
  try {
    const doc = await Doctor.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
}

export async function createSpeciality(req, res, next) {
  try {
    const doc = await Speciality.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
}

export async function createTreatment(req, res, next) {
  try {
    const doc = await Treatment.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
}

export async function upsertWaitingPeriod(req, res, next) {
  try {
    const { hospitalId, treatmentId, estimatedWait, notes, published = true } = req.body;
    const record = await WaitingPeriod.findOneAndUpdate(
      { hospitalId, treatmentId },
      { estimatedWait, notes, published },
      { new: true, upsert: true }
    );
    res.json(record);
  } catch (err) {
    next(err);
  }
}

export async function deleteWaitingPeriod(req, res, next) {
  try {
    await WaitingPeriod.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function createDestination(req, res, next) {
  try {
    const doc = await Destination.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
}

export async function createTravelPackage(req, res, next) {
  try {
    const doc = await TravelPackage.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
}
