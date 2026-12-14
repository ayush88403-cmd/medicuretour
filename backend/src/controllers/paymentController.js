import { Quotation } from '../models/index.js';
import * as paymentService from '../services/paymentService.js';

export async function createCoordinatorOrder(req, res, next) {
  try {
    const quotation = await Quotation.findById(req.body.quotationId);
    const result = await paymentService.createPaymentOrder({
      quotation,
      paymentKind: req.body.paymentKind,
      coordinatorId: req.user.sub,
    });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getPublicQuotationSummary(req, res, next) {
  try {
    const summary = await paymentService.getPublicQuotationSummary(req.query);
    res.json(summary);
  } catch (err) {
    next(err);
  }
}

export async function createPublicCheckoutOrder(req, res, next) {
  try {
    const quotation = await Quotation.findOne({
      quoteRef: req.body.quoteRef,
      enquiryReferenceId: req.body.enquiryRef,
    });
    const result = await paymentService.createPaymentOrder({
      quotation,
      paymentKind: req.body.paymentKind,
    });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function verifyPayment(req, res, next) {
  try {
    const result = await paymentService.verifyCheckoutPayment(req.body);
    res.json({
      verified: result.verified,
      alreadyCaptured: result.alreadyCaptured,
      transactionRef: result.transaction.transactionRef,
      paymentStatus: result.quotation?.paymentStatus,
      paidAmount: result.quotation?.paidAmount,
      remainingBalance: result.quotation?.remainingBalance,
      invoiceNumber: result.invoice?.invoiceNumber || null,
      invoiceDownloadToken: result.invoiceDownloadToken || '',
    });
  } catch (err) {
    next(err);
  }
}

export async function listTransactions(req, res, next) {
  try {
    const result = await paymentService.listPaymentTransactions(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function handleRazorpayWebhook(req, res, next) {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const eventId = String(req.headers['x-razorpay-event-id'] || '');
    const result = await paymentService.processRazorpayWebhook({
      rawBodyBuffer: req.body,
      signature,
      eventId,
    });
    res.status(200).json({ ok: true, ...result });
  } catch (err) {
    next(err);
  }
}
