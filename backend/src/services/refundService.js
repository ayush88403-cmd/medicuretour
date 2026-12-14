import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { getEnvConfig } from '../config/env.js';
import {
  CancellationPolicy,
  Invoice,
  MedicalEnquiry,
  PaymentTransaction,
  Quotation,
  RefundRequest,
  TravelEnquiry,
} from '../models/index.js';

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

export const DEFAULT_CANCELLATION_POLICY = {
  key: 'default',
  nonRefundableCoordinationFee: true,
  beforeConfirmationRefundPercent: 95,
  afterConfirmationRefundPercent: 80,
  withinNoticeWindowRefundPercent: 50,
  postArrivalRefundPercent: 25,
  agencyCancelledRefundPercent: 100,
  noticeWindowHours: 48,
  processingFeePercent: 2,
  policySummary:
    'Refunds depend on cancellation stage, non-refundable coordination fees, and payment gateway processing fees.',
  isActive: true,
};

export const REFUND_STATUS_TRANSITIONS = {
  requested: ['under_review', 'approved', 'rejected'],
  under_review: ['approved', 'rejected'],
  approved: ['processing', 'rejected'],
  processing: ['refunded', 'approved'],
  refunded: [],
  rejected: [],
};

export function validateRefundTransition(currentStatus, nextStatus) {
  const allowed = REFUND_STATUS_TRANSITIONS[currentStatus] || [];
  if (!allowed.includes(nextStatus)) {
    throw createHttpError(
      400,
      `Invalid refund status transition from '${currentStatus}' to '${nextStatus}'.`
    );
  }
  return true;
}

export async function getActiveCancellationPolicy(enquiryType = 'default') {
  const specific = await CancellationPolicy.findOne({
    key: enquiryType,
    isActive: true,
  }).lean();
  if (specific) return specific;

  const fallback = await CancellationPolicy.findOne({
    key: 'default',
    isActive: true,
  }).lean();
  return fallback || { ...DEFAULT_CANCELLATION_POLICY };
}

export async function upsertCancellationPolicy({ payload, coordinatorId }) {
  const { key, ...updates } = payload;
  const doc = await CancellationPolicy.findOneAndUpdate(
    { key },
    {
      $set: {
        ...updates,
        updatedBy: coordinatorId,
      },
      $setOnInsert: { key },
    },
    { new: true, upsert: true, runValidators: true }
  ).lean();
  return doc;
}

export async function listCancellationPolicies() {
  const policies = await CancellationPolicy.find({}).sort({ key: 1 }).lean();
  if (policies.length === 0) {
    return [{ ...DEFAULT_CANCELLATION_POLICY, isFallbackDefault: true }];
  }
  return policies;
}

export function calculateRefundBreakdown({
  quotation,
  transaction,
  cancellationStage,
  policy = DEFAULT_CANCELLATION_POLICY,
}) {
  if (!quotation) throw createHttpError(404, 'Quotation not found.');
  if (!transaction) throw createHttpError(404, 'Payment transaction not found.');
  if (!['captured', 'partially_refunded'].includes(transaction.status)) {
    throw createHttpError(400, 'Refunds can only be requested for captured payments.');
  }

  const remainingRefundable = Math.max(
    0,
    Math.round((Number(transaction.amount) - Number(transaction.refundedAmount || 0)) * 100) / 100
  );
  if (remainingRefundable <= 0) {
    throw createHttpError(409, 'This payment transaction has already been fully refunded.');
  }

  const stagePercentMap = {
    before_confirmation: Number(policy.beforeConfirmationRefundPercent ?? 95),
    after_confirmation: Number(policy.afterConfirmationRefundPercent ?? 80),
    within_notice_window: Number(policy.withinNoticeWindowRefundPercent ?? 50),
    post_arrival: Number(policy.postArrivalRefundPercent ?? 25),
    agency_cancelled: Number(policy.agencyCancelledRefundPercent ?? 100),
  };

  if (!(cancellationStage in stagePercentMap)) {
    throw createHttpError(400, 'Unsupported cancellation stage.');
  }

  const stageRefundPercent = stagePercentMap[cancellationStage];
  const processingFeePercent = Number(policy.processingFeePercent ?? 2);

  // Proportional non-refundable coordination fee deduction unless cancelled by agency
  let nonRefundableDeduction = 0;
  if (policy.nonRefundableCoordinationFee && cancellationStage !== 'agency_cancelled') {
    const coordinationTotal = (quotation.lineItems || [])
      .filter((item) => item.category === 'coordination_fee')
      .reduce((sum, item) => sum + Number(item.quantity || 1) * Number(item.unitAmount || 0), 0);

    const quoteTotal = Number(quotation.totalAmount || 0);
    if (coordinationTotal > 0 && quoteTotal > 0) {
      const ratio = Math.min(1, remainingRefundable / quoteTotal);
      nonRefundableDeduction = Math.min(
        remainingRefundable,
        Math.round(coordinationTotal * ratio * 100) / 100
      );
    }
  }

  const eligibleBase = Math.max(0, remainingRefundable - nonRefundableDeduction);
  const stageGross = eligibleBase * (stageRefundPercent / 100);
  const processingDeduction =
    cancellationStage === 'agency_cancelled' ? 0 : stageGross * (processingFeePercent / 100);

  const calculatedRefundableAmount = Math.max(
    0,
    Math.round((stageGross - processingDeduction) * 100) / 100
  );
  const calculatedRefundSubunits = Math.round(calculatedRefundableAmount * 100);
  const cancellationFeeAmount = Math.max(
    0,
    Math.round((remainingRefundable - calculatedRefundableAmount) * 100) / 100
  );

  return {
    currency: transaction.currency,
    capturedAmount: remainingRefundable,
    nonRefundableDeduction,
    cancellationFeeAmount,
    calculatedRefundableAmount,
    calculatedRefundSubunits,
    policySnapshot: {
      policyKey: policy.key || 'default',
      stageRefundPercent,
      processingFeePercent: cancellationStage === 'agency_cancelled' ? 0 : processingFeePercent,
      nonRefundableCoordinationFee: Boolean(policy.nonRefundableCoordinationFee),
    },
  };
}

async function verifyPatientOwnership({ quotation, email }) {
  let contact = null;
  if (quotation.enquiryType === 'medical' && quotation.medicalEnquiryId) {
    const enq = await MedicalEnquiry.findById(quotation.medicalEnquiryId)
      .select('patientName email phone')
      .lean();
    if (enq) contact = { name: enq.patientName, email: enq.email, phone: enq.phone || '' };
  } else if (quotation.enquiryType === 'travel' && quotation.travelEnquiryId) {
    const enq = await TravelEnquiry.findById(quotation.travelEnquiryId)
      .select('travelerName email phone')
      .lean();
    if (enq) contact = { name: enq.travelerName, email: enq.email, phone: enq.phone || '' };
  }

  if (!contact) {
    throw createHttpError(404, 'Linked enquiry record not found.');
  }
  if (contact.email.toLowerCase() !== String(email || '').trim().toLowerCase()) {
    throw createHttpError(403, 'Email verification failed for this quotation.');
  }
  return contact;
}

export async function previewPatientRefund({
  quoteRef,
  enquiryRef,
  email,
  transactionRef,
  cancellationStage,
}) {
  const quotation = await Quotation.findOne({
    quoteRef,
    enquiryReferenceId: enquiryRef,
  }).lean();
  if (!quotation) throw createHttpError(404, 'Matching quotation not found.');

  await verifyPatientOwnership({ quotation, email });

  const txFilter = {
    quotationId: quotation._id,
    status: { $in: ['captured', 'partially_refunded'] },
  };
  if (transactionRef) txFilter.transactionRef = transactionRef;

  const transactions = await PaymentTransaction.find(txFilter).sort({ paidAt: -1 }).lean();
  if (transactions.length === 0) {
    throw createHttpError(404, 'No captured refundable payments found for this quotation.');
  }

  const policy = await getActiveCancellationPolicy(quotation.enquiryType);
  const breakdowns = transactions.map((tx) => ({
    transactionRef: tx.transactionRef,
    paymentKind: tx.paymentKind,
    paidAt: tx.paidAt,
    ...calculateRefundBreakdown({
      quotation,
      transaction: tx,
      cancellationStage,
      policy,
    }),
  }));

  return {
    quoteRef: quotation.quoteRef,
    enquiryReferenceId: quotation.enquiryReferenceId,
    policySummary: policy.policySummary,
    cancellationStage,
    refundableTransactions: breakdowns,
  };
}

export async function createPatientRefundRequest({
  quoteRef,
  enquiryRef,
  email,
  transactionRef,
  cancellationStage,
  reasonCategory,
  reasonDetails,
}) {
  const quotation = await Quotation.findOne({
    quoteRef,
    enquiryReferenceId: enquiryRef,
  }).lean();
  if (!quotation) throw createHttpError(404, 'Matching quotation not found.');

  const contact = await verifyPatientOwnership({ quotation, email });

  const tx = await PaymentTransaction.findOne({
    quotationId: quotation._id,
    transactionRef,
  }).lean();
  if (!tx) throw createHttpError(404, 'Payment transaction not found for this quotation.');

  const existingOpen = await RefundRequest.findOne({
    paymentTransactionId: tx._id,
    status: { $in: ['requested', 'under_review', 'approved', 'processing'] },
  }).lean();
  if (existingOpen) {
    throw createHttpError(
      409,
      `An active refund request (${existingOpen.refundRequestRef}) is already in progress for this payment.`
    );
  }

  const policy = await getActiveCancellationPolicy(quotation.enquiryType);
  const breakdown = calculateRefundBreakdown({
    quotation,
    transaction: tx,
    cancellationStage,
    policy,
  });

  const refundRequestRef = `RFD-${Date.now().toString().slice(-6)}${crypto.randomInt(100, 999)}`;

  const created = await RefundRequest.create({
    refundRequestRef,
    quotationId: quotation._id,
    paymentTransactionId: tx._id,
    enquiryType: quotation.enquiryType,
    medicalEnquiryId: quotation.medicalEnquiryId || null,
    travelEnquiryId: quotation.travelEnquiryId || null,
    enquiryReferenceId: quotation.enquiryReferenceId,
    quoteRef: quotation.quoteRef,
    requestedBy: {
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      verifiedVia: 'reference_email',
    },
    cancellationStage,
    reasonCategory,
    reasonDetails,
    currency: breakdown.currency,
    capturedAmount: breakdown.capturedAmount,
    nonRefundableDeduction: breakdown.nonRefundableDeduction,
    cancellationFeeAmount: breakdown.cancellationFeeAmount,
    calculatedRefundableAmount: breakdown.calculatedRefundableAmount,
    policySnapshot: breakdown.policySnapshot,
    status: 'requested',
    auditTrail: [
      {
        action: 'refund_requested',
        fromStatus: '',
        toStatus: 'requested',
        actorType: 'patient',
        note: `Submitted via reference/email verification (${reasonCategory}). Calculated refundable amount: ${breakdown.currency} ${breakdown.calculatedRefundableAmount}.`,
        timestamp: new Date(),
      },
    ],
  });

  return created.toObject();
}

export async function getPatientRefundRequestStatus({ refundRequestRef, email }) {
  const reqDoc = await RefundRequest.findOne({ refundRequestRef })
    .select(
      'refundRequestRef quoteRef enquiryReferenceId cancellationStage reasonCategory currency capturedAmount nonRefundableDeduction cancellationFeeAmount calculatedRefundableAmount approvedRefundAmount status reviewNotes rejectionReason refundedAt requestedBy.email createdAt updatedAt'
    )
    .lean();

  if (!reqDoc) {
    throw createHttpError(404, 'Refund request not found.');
  }
  if (reqDoc.requestedBy?.email?.toLowerCase() !== String(email || '').trim().toLowerCase()) {
    throw createHttpError(403, 'Email verification failed for this refund request.');
  }

  return reqDoc;
}

export async function listRefundRequestsForCoordinator({
  page = 1,
  limit = 20,
  status,
  quotationId,
  enquiryReferenceId,
}) {
  const filter = {};
  if (status) filter.status = status;
  if (quotationId) filter.quotationId = quotationId;
  if (enquiryReferenceId) filter.enquiryReferenceId = enquiryReferenceId;

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    RefundRequest.find(filter)
      .populate('paymentTransactionId', 'transactionRef razorpayOrderId razorpayPaymentId amount refundedAmount status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    RefundRequest.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function reviewRefundRequest({
  refundRequestId,
  decision,
  approvedRefundAmount,
  reviewNotes = '',
  rejectionReason = '',
  coordinatorId,
}) {
  const refundReq = await RefundRequest.findById(refundRequestId);
  if (!refundReq) throw createHttpError(404, 'Refund request not found.');

  validateRefundTransition(refundReq.status, decision);

  const prevStatus = refundReq.status;

  if (decision === 'rejected') {
    if (!rejectionReason || rejectionReason.trim().length < 5) {
      throw createHttpError(400, 'A rejectionReason (min 5 characters) is required when rejecting.');
    }
    refundReq.rejectionReason = rejectionReason.trim();
  }

  if (decision === 'approved') {
    const finalApproved =
      approvedRefundAmount !== undefined
        ? Number(approvedRefundAmount)
        : Number(refundReq.calculatedRefundableAmount);

    if (finalApproved <= 0 || finalApproved > Number(refundReq.capturedAmount)) {
      throw createHttpError(
        400,
        'approvedRefundAmount must be greater than 0 and cannot exceed captured payment amount.'
      );
    }
    if (finalApproved > Number(refundReq.calculatedRefundableAmount) + 0.01) {
      throw createHttpError(
        400,
        'approvedRefundAmount cannot exceed backend policy calculatedRefundableAmount.'
      );
    }

    const rounded = Math.round(finalApproved * 100) / 100;
    refundReq.approvedRefundAmount = rounded;
    refundReq.approvedRefundSubunits = Math.round(rounded * 100);
  }

  refundReq.status = decision;
  refundReq.reviewedBy = coordinatorId;
  refundReq.reviewedAt = new Date();
  if (reviewNotes) refundReq.reviewNotes = reviewNotes;
  refundReq.auditTrail.push({
    action: `refund_${decision}`,
    fromStatus: prevStatus,
    toStatus: decision,
    actorType: 'coordinator',
    actorId: coordinatorId,
    note:
      decision === 'approved'
        ? `Approved refund of ${refundReq.currency} ${refundReq.approvedRefundAmount}. ${reviewNotes}`.trim()
        : (rejectionReason || reviewNotes || `Moved to ${decision}`),
    timestamp: new Date(),
  });

  await refundReq.save();
  return refundReq.toObject();
}

function getRazorpayRefundClient(customClient = null) {
  if (customClient) return customClient;
  const env = getEnvConfig();
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    throw createHttpError(
      503,
      'Razorpay refund execution is disabled until RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are configured.'
    );
  }
  return new Razorpay({
    key_id: env.RAZORPAY_KEY_ID,
    key_secret: env.RAZORPAY_KEY_SECRET,
  });
}

export async function applyVerifiedRefundSettlement({
  refundReq,
  gatewayRefundId,
  settledSubunits = null,
  verifiedVia = 'webhook',
  coordinatorId = null,
}) {
  if (refundReq.status === 'refunded') {
    return { refundRequest: refundReq.toObject(), duplicate: true };
  }

  const tx = await PaymentTransaction.findById(refundReq.paymentTransactionId);
  if (!tx) throw createHttpError(404, 'Linked payment transaction not found.');

  const expectedSubunits = Number(refundReq.approvedRefundSubunits || 0);
  if (settledSubunits !== null && Number(settledSubunits) !== expectedSubunits) {
    throw createHttpError(400, 'Verified refund amount mismatch detected.');
  }

  const settledAmount = Math.round((expectedSubunits / 100) * 100) / 100;
  const remainingTxAmount = Math.round((Number(tx.amount) - Number(tx.refundedAmount || 0)) * 100) / 100;
  if (settledAmount > remainingTxAmount + 0.01) {
    throw createHttpError(409, 'Refund exceeds remaining unrefunded transaction balance.');
  }

  const prevStatus = refundReq.status;
  refundReq.status = 'refunded';
  if (gatewayRefundId) refundReq.razorpayRefundId = gatewayRefundId;
  refundReq.refundedAt = refundReq.refundedAt || new Date();
  refundReq.auditTrail.push({
    action: verifiedVia === 'webhook' ? 'refund_settled_webhook' : 'refund_settled_gateway',
    fromStatus: prevStatus,
    toStatus: 'refunded',
    actorType: verifiedVia === 'webhook' ? 'webhook' : 'coordinator',
    actorId: coordinatorId,
    note: `Verified refund settlement of ${refundReq.currency} ${settledAmount} (${gatewayRefundId || refundReq.razorpayRefundId}).`,
    timestamp: new Date(),
  });
  await refundReq.save();

  tx.refundedAmount = Math.round((Number(tx.refundedAmount || 0) + settledAmount) * 100) / 100;
  tx.status = tx.refundedAmount >= Number(tx.amount) - 0.01 ? 'refunded' : 'partially_refunded';
  tx.auditTrail = tx.auditTrail || [];
  tx.auditTrail.push({
    action: 'payment_refunded',
    actorType: verifiedVia === 'webhook' ? 'webhook' : 'system',
    actorId: coordinatorId,
    note: `Refund settled for ${refundReq.refundRequestRef}: ${tx.currency} ${settledAmount}.`,
    timestamp: new Date(),
  });
  await tx.save();

  const quotation = await Quotation.findById(refundReq.quotationId);
  if (quotation) {
    const nextPaid = Math.max(
      0,
      Math.round((Number(quotation.paidAmount || 0) - settledAmount) * 100) / 100
    );
    const nextRemaining = Math.max(
      0,
      Math.round((Number(quotation.totalAmount || 0) - nextPaid) * 100) / 100
    );
    quotation.paidAmount = nextPaid;
    quotation.remainingBalance = nextRemaining;
    quotation.paymentStatus = nextPaid === 0 ? 'refunded' : 'partially_refunded';
    if (nextPaid === 0) {
      quotation.status = 'cancelled';
    }
    await quotation.save();
  }

  await Invoice.findOneAndUpdate(
    { paymentTransactionId: tx._id },
    { $set: { status: tx.status === 'refunded' ? 'refunded' : 'partially_refunded' } }
  );

  const enquiryNote = `Verified refund ${refundReq.refundRequestRef} (${refundReq.currency} ${settledAmount}) settled via Razorpay.`;
  if (refundReq.enquiryType === 'medical' && refundReq.medicalEnquiryId) {
    await MedicalEnquiry.findByIdAndUpdate(refundReq.medicalEnquiryId, {
      $push: { coordinationLog: { status: 'Refund Settled', note: enquiryNote, updatedAt: new Date() } },
    });
  } else if (refundReq.enquiryType === 'travel' && refundReq.travelEnquiryId) {
    await TravelEnquiry.findByIdAndUpdate(refundReq.travelEnquiryId, {
      $push: { coordinationLog: { status: 'Refund Settled', note: enquiryNote, updatedAt: new Date() } },
    });
  }

  return { refundRequest: refundReq.toObject(), duplicate: false };
}

export async function executeRazorpayRefund({
  refundRequestId,
  coordinatorId,
  notes = '',
  razorpayClient = null,
}) {
  // Guard disabled execution before modifying any DB state if real credentials are absent
  const client = getRazorpayRefundClient(razorpayClient);

  const refundReq = await RefundRequest.findById(refundRequestId);
  if (!refundReq) throw createHttpError(404, 'Refund request not found.');

  if (refundReq.status === 'refunded') {
    throw createHttpError(409, 'Refund has already been completed.');
  }
  if (refundReq.status === 'processing') {
    throw createHttpError(409, 'Refund is already in processing state.');
  }
  if (refundReq.status !== 'approved') {
    throw createHttpError(400, 'Only approved refund requests can be executed.');
  }

  const tx = await PaymentTransaction.findById(refundReq.paymentTransactionId).lean();
  if (!tx || !tx.razorpayPaymentId) {
    throw createHttpError(400, 'Verified Razorpay payment ID missing on transaction.');
  }

  const subunits = Number(refundReq.approvedRefundSubunits || 0);
  if (subunits < 100) {
    throw createHttpError(400, 'Approved refund amount must be at least 1.00 currency unit.');
  }

  const gatewayRefund = await client.payments.refund(tx.razorpayPaymentId, {
    amount: subunits,
    speed: 'normal',
    notes: {
      refundRequestRef: refundReq.refundRequestRef,
      quoteRef: refundReq.quoteRef,
      enquiryReferenceId: refundReq.enquiryReferenceId,
    },
  });

  if (!gatewayRefund?.id) {
    throw createHttpError(502, 'Payment gateway returned an unexpected refund response.');
  }

  refundReq.razorpayRefundId = gatewayRefund.id;
  refundReq.status = 'processing';
  refundReq.auditTrail.push({
    action: 'refund_initiated',
    fromStatus: 'approved',
    toStatus: 'processing',
    actorType: 'coordinator',
    actorId: coordinatorId,
    note: `Initiated Razorpay refund ${gatewayRefund.id} (${refundReq.currency} ${refundReq.approvedRefundAmount}). ${notes}`.trim(),
    timestamp: new Date(),
  });
  await refundReq.save();

  // Never mark 'refunded' unless gateway explicitly confirms status === 'processed'
  if (gatewayRefund.status === 'processed') {
    const settled = await applyVerifiedRefundSettlement({
      refundReq,
      gatewayRefundId: gatewayRefund.id,
      settledSubunits: gatewayRefund.amount ?? subunits,
      verifiedVia: 'gateway',
      coordinatorId,
    });
    return settled.refundRequest;
  }

  return refundReq.toObject();
}

export async function processRefundWebhookEvent({ payload, dedupeKey }) {
  const eventName = payload?.event || '';
  const refundEntity = payload?.payload?.refund?.entity;
  const refundId = refundEntity?.id;
  const refundReqRef = refundEntity?.notes?.refundRequestRef;

  if (!refundId && !refundReqRef) {
    return { handled: false, ignored: true, event: eventName };
  }

  const refundReq = await RefundRequest.findOne(
    refundId ? { razorpayRefundId: refundId } : { refundRequestRef: refundReqRef }
  );
  if (!refundReq) {
    return { handled: false, ignored: true, event: eventName };
  }

  if (refundReq.processedWebhookEventIds.includes(dedupeKey)) {
    return { handled: true, duplicate: true, event: eventName };
  }

  if (eventName === 'refund.created') {
    refundReq.processedWebhookEventIds.push(dedupeKey);
    if (!refundReq.razorpayRefundId && refundId) {
      refundReq.razorpayRefundId = refundId;
    }
    if (refundReq.status === 'approved') {
      refundReq.status = 'processing';
    }
    refundReq.auditTrail.push({
      action: 'refund_created_webhook',
      fromStatus: refundReq.status,
      toStatus: refundReq.status,
      actorType: 'webhook',
      note: `Webhook refund.created received (${refundId}).`,
      timestamp: new Date(),
    });
    await refundReq.save();
    return { handled: true, duplicate: false, event: eventName };
  }

  if (eventName === 'refund.processed') {
    if (refundEntity.status && refundEntity.status !== 'processed') {
      throw createHttpError(400, 'Refund webhook status is not processed.');
    }
    if (
      refundEntity.amount !== undefined &&
      Number(refundEntity.amount) !== Number(refundReq.approvedRefundSubunits)
    ) {
      throw createHttpError(400, 'Webhook refund amount mismatch.');
    }
    refundReq.processedWebhookEventIds.push(dedupeKey);
    await applyVerifiedRefundSettlement({
      refundReq,
      gatewayRefundId: refundId,
      settledSubunits: refundEntity.amount ?? null,
      verifiedVia: 'webhook',
    });
    return { handled: true, duplicate: false, event: eventName };
  }

  if (eventName === 'refund.failed') {
    const prev = refundReq.status;
    if (refundReq.status !== 'refunded') {
      refundReq.status = 'approved';
      refundReq.failureReason =
        refundEntity.error_description || refundEntity.error_reason || 'Gateway refund failed';
    }
    refundReq.processedWebhookEventIds.push(dedupeKey);
    refundReq.auditTrail.push({
      action: 'refund_failed_webhook',
      fromStatus: prev,
      toStatus: refundReq.status,
      actorType: 'webhook',
      note: `Webhook refund.failed received: ${refundReq.failureReason}`,
      timestamp: new Date(),
    });
    await refundReq.save();
    return { handled: true, duplicate: false, event: eventName };
  }

  return { handled: false, ignored: true, event: eventName };
}
