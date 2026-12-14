import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { getEnvConfig } from '../config/env.js';
import {
  MedicalEnquiry,
  PaymentTransaction,
  Quotation,
  TravelEnquiry,
} from '../models/index.js';
import {
  ensureInvoiceForTransaction,
  signInvoiceAccessToken,
} from './invoiceService.js';
import { processRefundWebhookEvent } from './refundService.js';

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function timingSafeHexCompare(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getRazorpayClient(customClient = null) {
  if (customClient) return customClient;
  const env = getEnvConfig();
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    throw createHttpError(
      503,
      'Razorpay credentials are not configured on the server (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET).'
    );
  }
  return new Razorpay({
    key_id: env.RAZORPAY_KEY_ID,
    key_secret: env.RAZORPAY_KEY_SECRET,
  });
}

export function getRemainingBalance(quotation) {
  const total = Number(quotation.totalAmount || 0);
  const paid = Number(quotation.paidAmount || 0);
  return Math.max(0, Math.round((total - paid) * 100) / 100);
}

export function calculatePaymentFromQuotation(quotation, paymentKind) {
  if (!quotation) throw createHttpError(404, 'Quotation not found');

  if (quotation.status === 'cancelled' || quotation.status === 'expired') {
    throw createHttpError(400, `Cannot pay a ${quotation.status} quotation.`);
  }

  if (quotation.validUntil && new Date(quotation.validUntil) < new Date()) {
    throw createHttpError(400, 'Quotation has expired. Request an updated quotation.');
  }

  const paid = Number(quotation.paidAmount || 0);
  const remaining = getRemainingBalance(quotation);

  if (quotation.paymentStatus === 'fully_paid' || remaining <= 0) {
    throw createHttpError(409, 'This quotation has already been paid in full.');
  }

  let amount = 0;
  if (paymentKind === 'full') {
    if (paid > 0) {
      throw createHttpError(
        409,
        'An advance payment has already been captured. Use paymentKind="balance" for the remaining amount.'
      );
    }
    amount = Number(quotation.totalAmount);
  } else if (paymentKind === 'advance') {
    if (!quotation.advanceAllowed) {
      throw createHttpError(400, 'Advance payment is not enabled for this quotation.');
    }
    if (paid > 0) {
      throw createHttpError(409, 'Advance payment has already been paid for this quotation.');
    }
    amount = Number(quotation.advanceAmount);
  } else if (paymentKind === 'balance') {
    if (paid <= 0) {
      throw createHttpError(400, 'Remaining balance payment requires an initial advance payment.');
    }
    amount = remaining;
  } else {
    throw createHttpError(400, 'Invalid paymentKind.');
  }

  const roundedAmount = Math.round(amount * 100) / 100;
  const amountSubunits = Math.round(roundedAmount * 100);

  if (amountSubunits < 100) {
    throw createHttpError(400, 'Payable amount must be at least 1.00 in the quotation currency.');
  }

  return {
    amount: roundedAmount,
    amountSubunits,
    currency: quotation.currency,
  };
}

export async function getPublicQuotationSummary({ quoteRef, enquiryRef }) {
  const quotation = await Quotation.findOne({
    quoteRef,
    enquiryReferenceId: enquiryRef,
  })
    .populate('hospitalId', 'name city location')
    .populate('doctorId', 'name')
    .populate('treatmentId', 'name')
    .lean();

  if (!quotation) {
    throw createHttpError(404, 'Matching quotation not found.');
  }

  const env = getEnvConfig();
  return {
    quoteRef: quotation.quoteRef,
    enquiryType: quotation.enquiryType,
    enquiryReferenceId: quotation.enquiryReferenceId,
    currency: quotation.currency,
    lineItems: quotation.lineItems,
    totalAmount: quotation.totalAmount,
    advanceAllowed: quotation.advanceAllowed,
    advancePercentage: quotation.advancePercentage,
    advanceAmount: quotation.advanceAmount,
    balanceAmount: quotation.balanceAmount,
    paidAmount: quotation.paidAmount || 0,
    remainingBalance: getRemainingBalance(quotation),
    paymentStatus: quotation.paymentStatus || 'unpaid',
    status: quotation.status,
    validUntil: quotation.validUntil,
    hospital: quotation.hospitalId || null,
    doctor: quotation.doctorId || null,
    treatment: quotation.treatmentId || null,
    razorpayKeyId: env.RAZORPAY_KEY_ID || '',
  };
}

export async function createPaymentOrder({
  quotation,
  paymentKind,
  coordinatorId = null,
  razorpayClient = null,
}) {
  const { amount, amountSubunits, currency } = calculatePaymentFromQuotation(
    quotation,
    paymentKind
  );

  // Reuse existing uncaptured order if same quotation, kind, and server-computed amount
  const existingOpen = await PaymentTransaction.findOne({
    quotationId: quotation._id,
    paymentKind,
    amountSubunits,
    currency,
    status: 'created',
  }).lean();

  const env = getEnvConfig();
  if (existingOpen) {
    return {
      transactionRef: existingOpen.transactionRef,
      orderId: existingOpen.razorpayOrderId,
      amount: existingOpen.amount,
      amountSubunits: existingOpen.amountSubunits,
      currency: existingOpen.currency,
      paymentKind: existingOpen.paymentKind,
      razorpayKeyId: env.RAZORPAY_KEY_ID || '',
      reusedOrder: true,
    };
  }

  const client = getRazorpayClient(razorpayClient);
  const transactionRef = `PAY-${Date.now().toString().slice(-6)}${crypto.randomInt(1000, 9999)}`;

  const order = await client.orders.create({
    amount: amountSubunits,
    currency,
    receipt: transactionRef,
    notes: {
      quoteRef: quotation.quoteRef,
      enquiryReferenceId: quotation.enquiryReferenceId,
      paymentKind,
    },
  });

  if (!order?.id || Number(order.amount) !== amountSubunits || order.currency !== currency) {
    throw createHttpError(502, 'Payment gateway returned an unexpected order payload.');
  }

  const tx = await PaymentTransaction.create({
    transactionRef,
    quotationId: quotation._id,
    enquiryType: quotation.enquiryType,
    medicalEnquiryId: quotation.medicalEnquiryId || null,
    travelEnquiryId: quotation.travelEnquiryId || null,
    enquiryReferenceId: quotation.enquiryReferenceId,
    paymentKind,
    currency,
    amount,
    amountSubunits,
    razorpayOrderId: order.id,
    status: 'created',
    createdBy: coordinatorId,
  });

  return {
    transactionRef: tx.transactionRef,
    orderId: tx.razorpayOrderId,
    amount: tx.amount,
    amountSubunits: tx.amountSubunits,
    currency: tx.currency,
    paymentKind: tx.paymentKind,
    razorpayKeyId: env.RAZORPAY_KEY_ID || '',
    reusedOrder: false,
  };
}

async function applyVerifiedCaptureToQuotation({ tx, paymentId, signature, verifiedVia }) {
  const quotation = await Quotation.findById(tx.quotationId);
  if (!quotation) throw createHttpError(404, 'Linked quotation not found');

  const currentRemaining = getRemainingBalance(quotation);
  if (quotation.paymentStatus === 'fully_paid' || currentRemaining <= 0) {
    throw createHttpError(409, 'Quotation is already fully paid.');
  }

  if (tx.amount > currentRemaining + 0.01) {
    throw createHttpError(409, 'Payment amount exceeds remaining quotation balance.');
  }

  tx.razorpayPaymentId = paymentId;
  if (signature) tx.razorpaySignature = signature;
  tx.status = 'captured';
  tx.paidAt = tx.paidAt || new Date();
  if (tx.verifiedVia && tx.verifiedVia !== verifiedVia) {
    tx.verifiedVia = 'both';
  } else {
    tx.verifiedVia = verifiedVia;
  }
  tx.auditTrail = tx.auditTrail || [];
  tx.auditTrail.push({
    action: 'payment_captured',
    actorType: verifiedVia === 'webhook' ? 'webhook' : 'system',
    note: `Captured ${tx.currency} ${tx.amount} via ${verifiedVia}.`,
    timestamp: new Date(),
  });
  await tx.save();

  const nextPaid = Math.round(((quotation.paidAmount || 0) + tx.amount) * 100) / 100;
  const nextRemaining = Math.max(
    0,
    Math.round((Number(quotation.totalAmount) - nextPaid) * 100) / 100
  );

  quotation.paidAmount = nextPaid;
  quotation.remainingBalance = nextRemaining;
  quotation.paymentStatus = nextRemaining === 0 ? 'fully_paid' : 'advance_paid';
  if (quotation.status === 'draft' || quotation.status === 'sent_to_patient') {
    quotation.status = 'accepted_by_patient';
  }
  await quotation.save();

  const { invoice } = await ensureInvoiceForTransaction({
    paymentTransactionId: tx._id,
    quotation: quotation.toObject(),
  });

  // Log verified payment milestone on parent enquiry without auto-booking appointments
  const note = `Verified ${tx.paymentKind} payment (${tx.currency} ${tx.amount}) via Razorpay (${tx.transactionRef}).`;
  if (quotation.enquiryType === 'medical' && quotation.medicalEnquiryId) {
    await MedicalEnquiry.findByIdAndUpdate(quotation.medicalEnquiryId, {
      $push: { coordinationLog: { status: 'Payment Verified', note, updatedAt: new Date() } },
    });
  } else if (quotation.enquiryType === 'travel' && quotation.travelEnquiryId) {
    await TravelEnquiry.findByIdAndUpdate(quotation.travelEnquiryId, {
      $push: { coordinationLog: { status: 'Payment Verified', note, updatedAt: new Date() } },
    });
  }

  return { tx: tx.toObject(), quotation: quotation.toObject(), invoice };
}

export async function verifyCheckoutPayment({
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
  keySecretOverride = null,
  razorpayClient = null,
}) {
  const env = getEnvConfig();
  const secret = keySecretOverride || env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    throw createHttpError(503, 'RAZORPAY_KEY_SECRET is not configured on the server.');
  }

  const tx = await PaymentTransaction.findOne({ razorpayOrderId: razorpay_order_id });
  if (!tx) {
    throw createHttpError(404, 'Payment order not found.');
  }

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (!timingSafeHexCompare(expectedSignature, razorpay_signature)) {
    throw createHttpError(400, 'Invalid Razorpay payment signature.');
  }

  // Idempotent return if this exact payment was already captured (e.g. webhook beat checkout verify)
  if (tx.status === 'captured') {
    if (tx.razorpayPaymentId && tx.razorpayPaymentId !== razorpay_payment_id) {
      throw createHttpError(409, 'Order was already captured with a different payment ID.');
    }
    if (tx.verifiedVia === 'webhook') {
      tx.verifiedVia = 'both';
      tx.razorpaySignature = razorpay_signature;
      await tx.save();
    }
    const quotation = await Quotation.findById(tx.quotationId).lean();
    const { invoice } = await ensureInvoiceForTransaction({
      paymentTransactionId: tx._id,
      quotation,
    });
    const invoiceDownloadToken = invoice
      ? signInvoiceAccessToken({
          invoiceNumber: invoice.invoiceNumber,
          email: invoice.customerDetails?.email,
          quoteRef: invoice.quoteRef,
          enquiryReferenceId: invoice.enquiryReferenceId,
        })
      : '';
    return {
      verified: true,
      alreadyCaptured: true,
      transaction: tx.toObject(),
      quotation,
      invoice,
      invoiceDownloadToken,
    };
  }

  // Optional gateway fetch verification for amount/currency match when live SDK client exists
  const client = razorpayClient || (env.RAZORPAY_KEY_ID ? getRazorpayClient() : null);
  if (client?.payments?.fetch) {
    const gatewayPayment = await client.payments.fetch(razorpay_payment_id);
    if (
      Number(gatewayPayment.amount) !== tx.amountSubunits ||
      gatewayPayment.currency !== tx.currency
    ) {
      throw createHttpError(400, 'Payment amount or currency mismatch detected.');
    }
  }

  const result = await applyVerifiedCaptureToQuotation({
    tx,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
    verifiedVia: 'checkout_signature',
  });

  const invoiceDownloadToken = result.invoice
    ? signInvoiceAccessToken({
        invoiceNumber: result.invoice.invoiceNumber,
        email: result.invoice.customerDetails?.email,
        quoteRef: result.invoice.quoteRef,
        enquiryReferenceId: result.invoice.enquiryReferenceId,
      })
    : '';

  return {
    verified: true,
    alreadyCaptured: false,
    transaction: result.tx,
    quotation: result.quotation,
    invoice: result.invoice,
    invoiceDownloadToken,
  };
}

export async function processRazorpayWebhook({
  rawBodyBuffer,
  signature,
  eventId = '',
  webhookSecretOverride = null,
}) {
  const env = getEnvConfig();
  const secret = webhookSecretOverride || env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    throw createHttpError(503, 'RAZORPAY_WEBHOOK_SECRET is not configured on the server.');
  }
  if (!signature || !Buffer.isBuffer(rawBodyBuffer)) {
    throw createHttpError(400, 'Missing webhook signature or raw payload buffer.');
  }

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(rawBodyBuffer)
    .digest('hex');

  if (!timingSafeHexCompare(expectedSignature, signature)) {
    throw createHttpError(401, 'Invalid Razorpay webhook signature.');
  }

  let payload;
  try {
    payload = JSON.parse(rawBodyBuffer.toString('utf8'));
  } catch {
    throw createHttpError(400, 'Malformed webhook JSON payload.');
  }

  const eventName = payload?.event || '';
  if (eventName.startsWith('refund.')) {
    const refundId = payload?.payload?.refund?.entity?.id || '';
    const dedupeKey = eventId || `${eventName}:${refundId}`;
    return processRefundWebhookEvent({ payload, dedupeKey });
  }

  const paymentEntity = payload?.payload?.payment?.entity;
  const orderId = paymentEntity?.order_id;
  const paymentId = paymentEntity?.id;

  if (!orderId) {
    return { handled: false, ignored: true, event: eventName };
  }

  const tx = await PaymentTransaction.findOne({ razorpayOrderId: orderId });
  if (!tx) {
    return { handled: false, ignored: true, event: eventName };
  }

  const dedupeKey = eventId || `${eventName}:${paymentId || orderId}`;
  if (tx.processedWebhookEventIds.includes(dedupeKey)) {
    return { handled: true, duplicate: true, event: eventName };
  }

  if (eventName === 'payment.captured') {
    if (
      Number(paymentEntity.amount) !== tx.amountSubunits ||
      paymentEntity.currency !== tx.currency
    ) {
      throw createHttpError(400, 'Webhook payment amount or currency mismatch.');
    }

    if (tx.status === 'captured') {
      if (tx.verifiedVia === 'checkout_signature') {
        tx.verifiedVia = 'both';
      }
      tx.processedWebhookEventIds.push(dedupeKey);
      await tx.save();
      return { handled: true, duplicate: true, event: eventName };
    }

    tx.processedWebhookEventIds.push(dedupeKey);
    await applyVerifiedCaptureToQuotation({
      tx,
      paymentId,
      signature: '',
      verifiedVia: 'webhook',
    });

    return { handled: true, duplicate: false, event: eventName };
  }

  if (eventName === 'payment.failed') {
    if (tx.status !== 'captured') {
      tx.status = 'failed';
      tx.failureReason =
        paymentEntity.error_description || paymentEntity.error_reason || 'Payment failed';
    }
    tx.processedWebhookEventIds.push(dedupeKey);
    await tx.save();
    return { handled: true, duplicate: false, event: eventName };
  }

  return { handled: false, ignored: true, event: eventName };
}

export async function listPaymentTransactions({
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
    PaymentTransaction.find(filter)
      .select('-razorpaySignature -processedWebhookEventIds')
      .populate('quotationId', 'quoteRef totalAmount paidAmount paymentStatus')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    PaymentTransaction.countDocuments(filter),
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
