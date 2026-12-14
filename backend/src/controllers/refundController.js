import * as refundService from '../services/refundService.js';

export async function previewPatientRefund(req, res, next) {
  try {
    const result = await refundService.previewPatientRefund(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function createPatientRefundRequest(req, res, next) {
  try {
    const created = await refundService.createPatientRefundRequest(req.body);
    res.status(201).json({
      refundRequestRef: created.refundRequestRef,
      quoteRef: created.quoteRef,
      enquiryReferenceId: created.enquiryReferenceId,
      currency: created.currency,
      capturedAmount: created.capturedAmount,
      nonRefundableDeduction: created.nonRefundableDeduction,
      cancellationFeeAmount: created.cancellationFeeAmount,
      calculatedRefundableAmount: created.calculatedRefundableAmount,
      status: created.status,
      createdAt: created.createdAt,
    });
  } catch (err) {
    next(err);
  }
}

export async function getPatientRefundStatus(req, res, next) {
  try {
    const statusDoc = await refundService.getPatientRefundRequestStatus(req.body);
    res.json(statusDoc);
  } catch (err) {
    next(err);
  }
}

export async function listCoordinatorRefunds(req, res, next) {
  try {
    const result = await refundService.listRefundRequestsForCoordinator(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function reviewCoordinatorRefund(req, res, next) {
  try {
    const updated = await refundService.reviewRefundRequest({
      refundRequestId: req.params.id,
      decision: req.body.decision,
      approvedRefundAmount: req.body.approvedRefundAmount,
      reviewNotes: req.body.reviewNotes,
      rejectionReason: req.body.rejectionReason,
      coordinatorId: req.user.sub,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function executeCoordinatorRefund(req, res, next) {
  try {
    const result = await refundService.executeRazorpayRefund({
      refundRequestId: req.params.id,
      coordinatorId: req.user.sub,
      notes: req.body.notes,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getCoordinatorCancellationPolicies(req, res, next) {
  try {
    const policies = await refundService.listCancellationPolicies();
    res.json({ items: policies });
  } catch (err) {
    next(err);
  }
}

export async function upsertCoordinatorCancellationPolicy(req, res, next) {
  try {
    const updated = await refundService.upsertCancellationPolicy({
      payload: req.body,
      coordinatorId: req.user.sub,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}
