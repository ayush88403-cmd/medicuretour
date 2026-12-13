import crypto from 'node:crypto';
import express from 'express';
import { authenticateJwt, requireRole } from '../middleware/auth.js';
import {
  AuditLog,
  Booking,
  Destination,
  Doctor,
  Hospital,
  MediaAsset,
  MedicalEnquiry,
  PageContent,
  Speciality,
  TravelEnquiry,
  TravelPackage,
  Treatment,
  WaitingPeriod,
} from '../models/index.js';

const router = express.Router();

router.use(authenticateJwt);

async function logAudit(req, action, entityType, entityId = '') {
  await AuditLog.create({
    actorEmail: req.user?.email,
    actorRole: req.user?.role,
    action,
    entityType,
    entityId: String(entityId),
  });
}

// Media Library CRUD (public assets only)
router.get('/media', requireRole('content_editor', 'medical_coordinator', 'travel_coordinator'), async (_req, res, next) => {
  try {
    res.json(await MediaAsset.find().sort({ createdAt: -1 }).lean());
  } catch (err) {
    next(err);
  }
});

router.post('/media', requireRole('content_editor'), async (req, res, next) => {
  try {
    const asset = await MediaAsset.create(req.body);
    await logAudit(req, `Added media asset ${asset.title}`, 'MediaAsset', asset._id);
    res.status(201).json(asset);
  } catch (err) {
    next(err);
  }
});

router.delete('/media/:id', requireRole('content_editor'), async (req, res, next) => {
  try {
    await MediaAsset.findByIdAndDelete(req.params.id);
    await logAudit(req, 'Deleted media asset', 'MediaAsset', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Page draft / publish management
router.put('/pages/:slug/draft', requireRole('content_editor'), async (req, res, next) => {
  try {
    const updated = await PageContent.findOneAndUpdate(
      { slug: req.params.slug },
      { draftPayload: req.body, status: 'draft' },
      { new: true, upsert: true }
    );
    await logAudit(req, `Saved page draft (${req.params.slug})`, 'PageContent', updated._id);
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.post('/pages/:slug/publish', requireRole('content_editor'), async (req, res, next) => {
  try {
    const page = await PageContent.findOne({ slug: req.params.slug });
    if (!page) return res.status(404).json({ message: 'Page not found' });
    page.publishedPayload = page.draftPayload;
    page.status = 'published';
    await page.save();
    await logAudit(req, `Published page (${req.params.slug})`, 'PageContent', page._id);
    return res.json(page);
  } catch (err) {
    return next(err);
  }
});

// Hospitals, Doctors, Specialities, Treatments
router.post('/hospitals', requireRole('medical_coordinator'), async (req, res, next) => {
  try {
    const doc = await Hospital.create(req.body);
    await logAudit(req, `Created hospital ${doc.name}`, 'Hospital', doc._id);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
});

router.put('/hospitals/:id', requireRole('medical_coordinator'), async (req, res, next) => {
  try {
    const doc = await Hospital.findByIdAndUpdate(req.params.id, req.body, { new: true });
    await logAudit(req, `Updated hospital ${doc?.name}`, 'Hospital', req.params.id);
    res.json(doc);
  } catch (err) {
    next(err);
  }
});

router.post('/doctors', requireRole('medical_coordinator'), async (req, res, next) => {
  try {
    const doc = await Doctor.create(req.body);
    await logAudit(req, `Created doctor ${doc.name}`, 'Doctor', doc._id);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
});

router.post('/specialities', requireRole('medical_coordinator'), async (req, res, next) => {
  try {
    const doc = await Speciality.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
});

router.post('/treatments', requireRole('medical_coordinator'), async (req, res, next) => {
  try {
    const doc = await Treatment.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
});

// Independent Hospital + Treatment Waiting Periods
router.put('/waiting-periods', requireRole('medical_coordinator'), async (req, res, next) => {
  try {
    const { hospitalId, treatmentId, estimatedWait, notes, published = true } = req.body;
    const record = await WaitingPeriod.findOneAndUpdate(
      { hospitalId, treatmentId },
      { estimatedWait, notes, published },
      { new: true, upsert: true }
    );
    await logAudit(req, 'Updated waiting period estimate', 'WaitingPeriod', record._id);
    res.json(record);
  } catch (err) {
    next(err);
  }
});

router.delete('/waiting-periods/:id', requireRole('medical_coordinator'), async (req, res, next) => {
  try {
    await WaitingPeriod.findByIdAndDelete(req.params.id);
    await logAudit(req, 'Deleted waiting period estimate', 'WaitingPeriod', req.params.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Travel Destinations & Packages
router.post('/destinations', requireRole('travel_coordinator', 'content_editor'), async (req, res, next) => {
  try {
    const doc = await Destination.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
});

router.post('/packages', requireRole('travel_coordinator'), async (req, res, next) => {
  try {
    const doc = await TravelPackage.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
});

// Enquiry & Booking management
router.get('/medical-enquiries', requireRole('medical_coordinator'), async (_req, res, next) => {
  try {
    res.json(await MedicalEnquiry.find().sort({ createdAt: -1 }).lean());
  } catch (err) {
    next(err);
  }
});

router.get('/travel-enquiries', requireRole('travel_coordinator'), async (_req, res, next) => {
  try {
    res.json(await TravelEnquiry.find().sort({ createdAt: -1 }).lean());
  } catch (err) {
    next(err);
  }
});

// Server-side Payment Webhook Verification Scaffold
router.post('/payments/webhook', express.raw({ type: 'application/json' }), async (req, res, next) => {
  try {
    const signature = req.headers['x-gateway-signature'];
    const secret = process.env.PAYMENT_WEBHOOK_SECRET || '';
    if (!secret || !signature) {
      return res.status(400).json({ message: 'Webhook verification secret or signature missing.' });
    }

    const expected = crypto
      .createHmac('sha256', secret)
      .update(JSON.stringify(req.body))
      .digest('hex');

    if (signature !== expected) {
      return res.status(401).json({ message: 'Invalid payment webhook signature.' });
    }

    const { bookingRef, gatewayOrderId, gatewayPaymentId, status } = req.body;
    await Booking.findOneAndUpdate(
      { bookingRef, 'paymentMilestones.gatewayOrderId': gatewayOrderId },
      {
        $set: {
          'paymentMilestones.$.status': status === 'captured' ? 'paid' : 'pending',
          'paymentMilestones.$.gatewayPaymentId': gatewayPaymentId,
          'paymentMilestones.$.webhookVerified': true,
          'paymentMilestones.$.paidAt': new Date(),
        },
      }
    );

    return res.json({ verified: true });
  } catch (err) {
    return next(err);
  }
});

router.get('/audit-logs', requireRole('super_admin'), async (_req, res, next) => {
  try {
    res.json(await AuditLog.find().sort({ createdAt: -1 }).limit(100).lean());
  } catch (err) {
    next(err);
  }
});

export default router;
