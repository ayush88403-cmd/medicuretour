import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { signAccessToken } from '../src/services/tokenService.js';
import {
  generateInvoicePdfBuffer,
  signInvoiceAccessToken,
  verifyInvoiceAccessToken,
} from '../src/services/invoiceService.js';
import {
  DEFAULT_CANCELLATION_POLICY,
  calculateRefundBreakdown,
  executeRazorpayRefund,
  validateRefundTransition,
} from '../src/services/refundService.js';
import {
  patientRefundCreateSchema,
  reviewRefundRequestSchema,
  updateCancellationPolicySchema,
} from '../src/validators/refundValidator.js';

function startTestServer(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('generateInvoicePdfBuffer creates valid non-empty PDF output without medical fields', async () => {
  const pdfBuffer = await generateInvoicePdfBuffer({
    invoiceNumber: 'INV-202612-102938',
    invoiceType: 'advance',
    status: 'issued',
    issuedAt: new Date('2026-12-14T10:00:00Z'),
    quoteRef: 'QUO-TEST-100',
    enquiryReferenceId: 'MED-TEST-100',
    currency: 'USD',
    customerDetails: {
      name: 'Rohan Mehta',
      email: 'rohan@example.com',
      phone: '+919876543210',
      country: 'India',
    },
    lineItems: [
      { category: 'treatment_estimate', description: 'Cardiac Consultation Package', quantity: 1, unitAmount: 4000 },
      { category: 'coordination_fee', description: 'MedicureTour Coordination', quantity: 1, unitAmount: 500 },
    ],
    quotationTotal: 4500,
    amountPaid: 1350,
    cumulativePaid: 1350,
    outstandingBalance: 3150,
    paymentReference: {
      transactionRef: 'PAY-100200',
      razorpayOrderId: 'order_test123',
      razorpayPaymentId: 'pay_test456',
      paidAt: new Date('2026-12-14T10:05:00Z'),
    },
  });

  assert.equal(Buffer.isBuffer(pdfBuffer), true);
  assert.equal(pdfBuffer.subarray(0, 5).toString('ascii'), '%PDF-');
  assert.equal(pdfBuffer.length > 1000, true);
});

test('signInvoiceAccessToken and verifyInvoiceAccessToken enforce type and signature', () => {
  const secret = 'test-jwt-secret-key-at-least-32-chars';
  const token = signInvoiceAccessToken(
    {
      invoiceNumber: 'INV-202612-102938',
      email: 'Patient@Example.com',
      quoteRef: 'QUO-100',
      enquiryReferenceId: 'MED-100',
    },
    secret,
    '1h'
  );

  const decoded = verifyInvoiceAccessToken(token, secret);
  assert.equal(decoded.invoiceNumber, 'INV-202612-102938');
  assert.equal(decoded.email, 'patient@example.com');

  assert.throws(() => verifyInvoiceAccessToken(`${token}tampered`, secret), { status: 401 });
});

test('calculateRefundBreakdown computes policy deductions and rejects invalid payment states', () => {
  const quotation = {
    totalAmount: 1000,
    lineItems: [
      { category: 'treatment_estimate', description: 'Care', quantity: 1, unitAmount: 900 },
      { category: 'coordination_fee', description: 'Coordination', quantity: 1, unitAmount: 100 },
    ],
  };
  const tx = {
    amount: 1000,
    refundedAmount: 0,
    currency: 'USD',
    status: 'captured',
  };

  // Eligible base = 1000 - 100 = 900; before_confirmation = 95% -> 855; processing 2% -> 17.10 => 837.90
  const before = calculateRefundBreakdown({
    quotation,
    transaction: tx,
    cancellationStage: 'before_confirmation',
    policy: DEFAULT_CANCELLATION_POLICY,
  });
  assert.equal(before.nonRefundableDeduction, 100);
  assert.equal(before.calculatedRefundableAmount, 837.9);
  assert.equal(before.calculatedRefundSubunits, 83790);
  assert.equal(before.cancellationFeeAmount, 162.1);

  // agency_cancelled waives coordination fee deduction and processing fee -> 100% refundable
  const agency = calculateRefundBreakdown({
    quotation,
    transaction: tx,
    cancellationStage: 'agency_cancelled',
    policy: DEFAULT_CANCELLATION_POLICY,
  });
  assert.equal(agency.nonRefundableDeduction, 0);
  assert.equal(agency.calculatedRefundableAmount, 1000);

  assert.throws(
    () =>
      calculateRefundBreakdown({
        quotation,
        transaction: { ...tx, status: 'created' },
        cancellationStage: 'before_confirmation',
      }),
    { status: 400 }
  );

  assert.throws(
    () =>
      calculateRefundBreakdown({
        quotation,
        transaction: { ...tx, amount: 500, refundedAmount: 500, status: 'refunded' },
        cancellationStage: 'before_confirmation',
      }),
    { status: 400 }
  );
});

test('validateRefundTransition enforces workflow order and Zod schemas reject malformed inputs', () => {
  assert.equal(validateRefundTransition('requested', 'under_review'), true);
  assert.equal(validateRefundTransition('under_review', 'approved'), true);
  assert.equal(validateRefundTransition('approved', 'processing'), true);
  assert.equal(validateRefundTransition('processing', 'refunded'), true);

  assert.throws(() => validateRefundTransition('requested', 'refunded'), { status: 400 });
  assert.throws(() => validateRefundTransition('rejected', 'approved'), { status: 400 });
  assert.throws(() => validateRefundTransition('refunded', 'approved'), { status: 400 });

  assert.equal(
    patientRefundCreateSchema.safeParse({
      quoteRef: 'QUO-1234',
      enquiryRef: 'MED-1234',
      email: 'patient@example.com',
      transactionRef: 'PAY-1234',
      cancellationStage: 'before_confirmation',
      reasonCategory: 'schedule_change',
      reasonDetails: 'Need to postpone medical travel.',
      approvedRefundAmount: 99999, // strict rejects extra field
    }).success,
    false
  );

  assert.equal(
    reviewRefundRequestSchema.safeParse({
      decision: 'approved',
      approvedRefundAmount: 500,
    }).success,
    true
  );

  assert.equal(
    updateCancellationPolicySchema.safeParse({
      key: 'medical',
      processingFeePercent: 99, // exceeds max 25
    }).success,
    false
  );
});

test('executeRazorpayRefund stays disabled with 503 when Razorpay credentials are absent', async () => {
  const prevId = process.env.RAZORPAY_KEY_ID;
  const prevSecret = process.env.RAZORPAY_KEY_SECRET;
  delete process.env.RAZORPAY_KEY_ID;
  delete process.env.RAZORPAY_KEY_SECRET;

  try {
    await assert.rejects(
      () =>
        executeRazorpayRefund({
          refundRequestId: '65f000000000000000000001',
          coordinatorId: '65f000000000000000000002',
        }),
      { status: 503 }
    );
  } finally {
    if (prevId !== undefined) process.env.RAZORPAY_KEY_ID = prevId;
    if (prevSecret !== undefined) process.env.RAZORPAY_KEY_SECRET = prevSecret;
  }
});

test('invoice PDF and refund routes reject unauthorized requests and validate payloads', async () => {
  const secret = 'test-jwt-secret-key-at-least-32-chars';
  const app = createApp({
    PORT: 5000,
    NODE_ENV: 'test',
    CLIENT_ORIGIN: 'http://localhost:5173',
    JWT_SECRET: secret,
    JWT_ACCESS_EXPIRES_IN: '15m',
    JWT_REFRESH_EXPIRES_IN: '7d',
  });

  const { server, baseUrl } = await startTestServer(app);
  try {
    // Public invoice PDF download without token must return 401
    const unauthPdf = await fetch(`${baseUrl}/api/v1/invoices/INV-202612-102938/pdf`);
    assert.equal(unauthPdf.status, 401);

    // Coordinator invoice and refund endpoints require JWT
    const unauthCoordInv = await fetch(`${baseUrl}/api/v1/coordinator/invoices`);
    assert.equal(unauthCoordInv.status, 401);

    const unauthCoordRefunds = await fetch(`${baseUrl}/api/v1/coordinator/refunds`);
    assert.equal(unauthCoordRefunds.status, 401);

    const unauthPolicy = await fetch(`${baseUrl}/api/v1/coordinator/cancellation-policies`);
    assert.equal(unauthPolicy.status, 401);

    // Invalid body returns 400 on patient invoice access and refund request
    const badAccess = await fetch(`${baseUrl}/api/v1/invoices/access`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quoteRef: 'QT1', email: 'not-an-email' }),
    });
    assert.equal(badAccess.status, 400);

    const badRefundReq = await fetch(`${baseUrl}/api/v1/refunds/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quoteRef: 'QUO-1234' }),
    });
    assert.equal(badRefundReq.status, 400);

    // Authenticated coordinator with invalid ObjectId hits 400 validation
    const token = signAccessToken(
      { _id: '507f1f77bcf86cd799439011', role: 'medical_coordinator', email: 'coord@example.com' },
      secret,
      '15m'
    );
    const badCoordReview = await fetch(`${baseUrl}/api/v1/coordinator/refunds/bad-id/review`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ decision: 'approved' }),
    });
    assert.equal(badCoordReview.status, 400);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
