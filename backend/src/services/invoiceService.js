import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import PDFDocument from 'pdfkit';
import { getEnvConfig } from '../config/env.js';
import {
  Invoice,
  MedicalEnquiry,
  PaymentTransaction,
  Quotation,
  TravelEnquiry,
} from '../models/index.js';

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function formatMoney(amount, currency = 'USD') {
  const num = Number(amount || 0);
  return `${currency} ${num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function generateInvoiceNumber() {
  const now = new Date();
  const ym = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  const suffix = crypto.randomInt(100000, 999999);
  return `INV-${ym}-${suffix}`;
}

export function signInvoiceAccessToken(
  { invoiceNumber, email, quoteRef, enquiryReferenceId },
  secretOverride = null,
  expiresIn = '24h'
) {
  const env = getEnvConfig();
  const secret = secretOverride || env.JWT_SECRET;
  if (!secret) {
    throw createHttpError(500, 'Server secret unavailable to sign invoice access token.');
  }
  return jwt.sign(
    {
      type: 'invoice_access',
      invoiceNumber,
      email: String(email || '').toLowerCase().trim(),
      quoteRef,
      enquiryReferenceId,
    },
    secret,
    { expiresIn }
  );
}

export function verifyInvoiceAccessToken(token, secretOverride = null) {
  const env = getEnvConfig();
  const secret = secretOverride || env.JWT_SECRET;
  try {
    const decoded = jwt.verify(token, secret);
    if (decoded?.type !== 'invoice_access' || !decoded?.invoiceNumber) {
      throw createHttpError(401, 'Invalid invoice access token.');
    }
    return decoded;
  } catch (err) {
    if (err.status) throw err;
    throw createHttpError(401, 'Invalid or expired invoice access token.');
  }
}

async function resolveCustomerContactDetails(quotation) {
  if (quotation.enquiryType === 'medical' && quotation.medicalEnquiryId) {
    // Select strictly non-medical contact details; never expose medical reports/history on invoices
    const enquiry = await MedicalEnquiry.findById(quotation.medicalEnquiryId)
      .select('patientName email phone country')
      .lean();
    if (enquiry) {
      return {
        name: enquiry.patientName,
        email: enquiry.email,
        phone: enquiry.phone || '',
        country: enquiry.country || '',
      };
    }
  } else if (quotation.enquiryType === 'travel' && quotation.travelEnquiryId) {
    const enquiry = await TravelEnquiry.findById(quotation.travelEnquiryId)
      .select('travelerName email phone')
      .lean();
    if (enquiry) {
      return {
        name: enquiry.travelerName,
        email: enquiry.email,
        phone: enquiry.phone || '',
        country: '',
      };
    }
  }

  throw createHttpError(404, 'Linked enquiry contact record not found for invoice generation.');
}

export async function ensureInvoiceForTransaction({ paymentTransactionId, quotation = null }) {
  const existing = await Invoice.findOne({ paymentTransactionId }).lean();
  if (existing) {
    return { invoice: existing, created: false };
  }

  const tx = await PaymentTransaction.findById(paymentTransactionId);
  if (!tx) {
    throw createHttpError(404, 'Payment transaction not found.');
  }
  if (!['captured', 'partially_refunded', 'refunded'].includes(tx.status)) {
    throw createHttpError(400, 'Invoices can only be generated for verified captured payments.');
  }

  const quoteDoc = quotation || (await Quotation.findById(tx.quotationId).lean());
  if (!quoteDoc) {
    throw createHttpError(404, 'Linked quotation not found.');
  }

  const customerDetails = await resolveCustomerContactDetails(quoteDoc);
  const cumulativePaid = Number(quoteDoc.paidAmount || tx.amount);
  const outstandingBalance = Math.max(
    0,
    Math.round((Number(quoteDoc.totalAmount || 0) - cumulativePaid) * 100) / 100
  );

  const lineItems =
    Array.isArray(quoteDoc.lineItems) && quoteDoc.lineItems.length > 0
      ? quoteDoc.lineItems.map((item) => ({
          category: item.category,
          description: item.description,
          quantity: item.quantity || 1,
          unitAmount: item.unitAmount,
        }))
      : [
          {
            category: quoteDoc.enquiryType === 'medical' ? 'treatment_estimate' : 'other',
            description: `MedicureTour ${quoteDoc.enquiryType} coordination quotation (${quoteDoc.quoteRef})`,
            quantity: 1,
            unitAmount: Number(quoteDoc.totalAmount || tx.amount),
          },
        ];

  try {
    const createdInvoice = await Invoice.create({
      invoiceNumber: generateInvoiceNumber(),
      paymentTransactionId: tx._id,
      quotationId: quoteDoc._id,
      enquiryType: tx.enquiryType,
      medicalEnquiryId: quoteDoc.medicalEnquiryId || null,
      travelEnquiryId: quoteDoc.travelEnquiryId || null,
      enquiryReferenceId: quoteDoc.enquiryReferenceId,
      quoteRef: quoteDoc.quoteRef,
      invoiceType: tx.paymentKind,
      customerDetails,
      lineItems,
      currency: tx.currency,
      quotationTotal: Number(quoteDoc.totalAmount || 0),
      amountPaid: tx.amount,
      cumulativePaid,
      outstandingBalance,
      paymentReference: {
        transactionRef: tx.transactionRef,
        razorpayOrderId: tx.razorpayOrderId,
        razorpayPaymentId: tx.razorpayPaymentId || '',
        paidAt: tx.paidAt || new Date(),
      },
      status: tx.status === 'refunded' ? 'refunded' : 'issued',
      issuedAt: new Date(),
    });

    tx.auditTrail.push({
      action: 'invoice_issued',
      actorType: 'system',
      note: `Issued invoice ${createdInvoice.invoiceNumber} (${tx.currency} ${tx.amount}).`,
      timestamp: new Date(),
    });
    await tx.save();

    return { invoice: createdInvoice.toObject(), created: true };
  } catch (err) {
    if (err?.code === 11000) {
      const concurrent = await Invoice.findOne({ paymentTransactionId }).lean();
      if (concurrent) return { invoice: concurrent, created: false };
    }
    throw err;
  }
}

export function generateInvoicePdfBuffer(invoice) {
  if (!invoice) {
    throw createHttpError(404, 'Invoice record required to render PDF.');
  }

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 48 });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const typeLabels = {
      advance: 'Advance Payment Invoice',
      full: 'Full Payment Invoice',
      balance: 'Remaining Balance Invoice',
    };

    // Header
    doc
      .fontSize(20)
      .fillColor('#0e5a9e')
      .text('MedicureTour', 48, 48)
      .fontSize(10)
      .fillColor('#475569')
      .text('Medical Tourism & Travel Coordination Services', 48, 72);

    doc
      .fontSize(16)
      .fillColor('#0f172a')
      .text('TAX / PAYMENT INVOICE', 320, 48, { align: 'right' })
      .fontSize(10)
      .fillColor('#334155')
      .text(`Invoice #: ${invoice.invoiceNumber}`, 320, 70, { align: 'right' })
      .text(`Type: ${typeLabels[invoice.invoiceType] || invoice.invoiceType}`, 320, 84, {
        align: 'right',
      })
      .text(`Status: ${String(invoice.status || 'issued').toUpperCase()}`, 320, 98, {
        align: 'right',
      })
      .text(
        `Issued: ${new Date(invoice.issuedAt || invoice.createdAt || Date.now()).toISOString().slice(0, 10)}`,
        320,
        112,
        { align: 'right' }
      );

    doc.moveTo(48, 134).lineTo(547, 134).strokeColor('#cbd5e1').stroke();

    // Bill To & References
    doc
      .fontSize(11)
      .fillColor('#0f172a')
      .text('Billed To', 48, 150)
      .fontSize(10)
      .fillColor('#334155')
      .text(invoice.customerDetails?.name || 'Patient / Traveller', 48, 166)
      .text(invoice.customerDetails?.email || '', 48, 180)
      .text(
        [invoice.customerDetails?.phone, invoice.customerDetails?.country].filter(Boolean).join(' • '),
        48,
        194
      );

    doc
      .fontSize(11)
      .fillColor('#0f172a')
      .text('Booking & Quotation Reference', 320, 150, { align: 'right' })
      .fontSize(10)
      .fillColor('#334155')
      .text(`Quotation Ref: ${invoice.quoteRef}`, 320, 166, { align: 'right' })
      .text(`Enquiry Ref: ${invoice.enquiryReferenceId}`, 320, 180, { align: 'right' })
      .text(`Currency: ${invoice.currency}`, 320, 194, { align: 'right' });

    // Itemized Table Header
    let y = 232;
    doc.rect(48, y, 499, 24).fill('#f1f5f9');
    doc
      .fillColor('#0f172a')
      .fontSize(9.5)
      .text('Description', 56, y + 7, { width: 250 })
      .text('Qty', 315, y + 7, { width: 40, align: 'right' })
      .text('Unit Rate', 365, y + 7, { width: 85, align: 'right' })
      .text('Total', 455, y + 7, { width: 84, align: 'right' });

    y += 30;
    const items = Array.isArray(invoice.lineItems) ? invoice.lineItems : [];
    for (const item of items) {
      if (y > 670) {
        doc.addPage();
        y = 56;
      }
      const lineTotal = Number(item.quantity || 1) * Number(item.unitAmount || 0);
      doc
        .fillColor('#1e293b')
        .fontSize(9.5)
        .text(`${item.description} (${item.category})`, 56, y, { width: 250 })
        .text(String(item.quantity || 1), 315, y, { width: 40, align: 'right' })
        .text(formatMoney(item.unitAmount, invoice.currency), 365, y, { width: 85, align: 'right' })
        .text(formatMoney(lineTotal, invoice.currency), 455, y, { width: 84, align: 'right' });
      y += 22;
      doc.moveTo(48, y - 4).lineTo(547, y - 4).strokeColor('#e2e8f0').stroke();
    }

    // Payment & Balance Summary
    y += 14;
    doc.rect(280, y, 267, 94).fill('#f8fafc').strokeColor('#cbd5e1').stroke();
    doc
      .fillColor('#334155')
      .fontSize(10)
      .text('Quotation Total:', 292, y + 12)
      .text(formatMoney(invoice.quotationTotal, invoice.currency), 410, y + 12, {
        width: 125,
        align: 'right',
      })
      .fillColor('#0f172a')
      .text('Amount Paid (This Payment):', 292, y + 32)
      .text(formatMoney(invoice.amountPaid, invoice.currency), 410, y + 32, {
        width: 125,
        align: 'right',
      })
      .fillColor('#334155')
      .text('Cumulative Paid:', 292, y + 52)
      .text(formatMoney(invoice.cumulativePaid, invoice.currency), 410, y + 52, {
        width: 125,
        align: 'right',
      })
      .fillColor('#0e5a9e')
      .text('Outstanding Balance:', 292, y + 72)
      .text(formatMoney(invoice.outstandingBalance, invoice.currency), 410, y + 72, {
        width: 125,
        align: 'right',
      });

    // Payment Reference Block
    const refY = y + 114;
    doc
      .fillColor('#0f172a')
      .fontSize(10.5)
      .text('Verified Payment Reference', 48, refY)
      .fontSize(9.5)
      .fillColor('#475569')
      .text(`Transaction Ref: ${invoice.paymentReference?.transactionRef || ''}`, 48, refY + 18)
      .text(`Razorpay Order ID: ${invoice.paymentReference?.razorpayOrderId || ''}`, 48, refY + 32)
      .text(
        `Razorpay Payment ID: ${invoice.paymentReference?.razorpayPaymentId || 'N/A'}`,
        48,
        refY + 46
      )
      .text(
        `Payment Captured At: ${
          invoice.paymentReference?.paidAt
            ? new Date(invoice.paymentReference.paidAt).toISOString()
            : 'N/A'
        }`,
        48,
        refY + 60
      );

    doc
      .fontSize(8.5)
      .fillColor('#64748b')
      .text(
        'Generated electronically by MedicureTour after verified Razorpay payment confirmation. Medical reports and clinical notes are kept confidential and excluded from billing invoices.',
        48,
        755,
        { width: 499, align: 'center' }
      );

    doc.end();
  });
}

export async function listInvoicesForCoordinator({
  page = 1,
  limit = 20,
  status,
  quotationId,
  enquiryReferenceId,
  invoiceNumber,
}) {
  const filter = {};
  if (status) filter.status = status;
  if (quotationId) filter.quotationId = quotationId;
  if (enquiryReferenceId) filter.enquiryReferenceId = enquiryReferenceId;
  if (invoiceNumber) filter.invoiceNumber = invoiceNumber;

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Invoice.find(filter).sort({ issuedAt: -1 }).skip(skip).limit(limit).lean(),
    Invoice.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function getInvoiceByIdForCoordinator(id) {
  const invoice = await Invoice.findById(id).lean();
  if (!invoice) throw createHttpError(404, 'Invoice not found.');
  return invoice;
}

export async function issuePatientInvoiceTokens({ quoteRef, enquiryRef, email }) {
  const quotation = await Quotation.findOne({
    quoteRef,
    enquiryReferenceId: enquiryRef,
  }).lean();
  if (!quotation) {
    throw createHttpError(404, 'Matching quotation not found.');
  }

  const contact = await resolveCustomerContactDetails(quotation);
  if (contact.email.toLowerCase() !== String(email || '').trim().toLowerCase()) {
    throw createHttpError(403, 'Email verification failed for this quotation.');
  }

  const invoices = await Invoice.find({ quotationId: quotation._id })
    .sort({ issuedAt: -1 })
    .lean();

  return invoices.map((inv) => ({
    invoiceNumber: inv.invoiceNumber,
    invoiceType: inv.invoiceType,
    currency: inv.currency,
    amountPaid: inv.amountPaid,
    cumulativePaid: inv.cumulativePaid,
    outstandingBalance: inv.outstandingBalance,
    status: inv.status,
    issuedAt: inv.issuedAt,
    paymentReference: inv.paymentReference,
    downloadToken: signInvoiceAccessToken({
      invoiceNumber: inv.invoiceNumber,
      email: contact.email,
      quoteRef: inv.quoteRef,
      enquiryReferenceId: inv.enquiryReferenceId,
    }),
  }));
}

export async function getAuthorizedInvoiceForPatientDownload({ invoiceNumber, token }) {
  const decoded = verifyInvoiceAccessToken(token);
  if (decoded.invoiceNumber !== invoiceNumber) {
    throw createHttpError(403, 'Invoice access token does not match requested invoice.');
  }

  const invoice = await Invoice.findOne({ invoiceNumber }).lean();
  if (!invoice) {
    throw createHttpError(404, 'Invoice not found.');
  }

  if (
    invoice.customerDetails?.email?.toLowerCase() !== decoded.email?.toLowerCase() ||
    invoice.quoteRef !== decoded.quoteRef
  ) {
    throw createHttpError(403, 'Invoice verification mismatch.');
  }

  return invoice;
}
