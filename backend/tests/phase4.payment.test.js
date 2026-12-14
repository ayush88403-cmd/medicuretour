import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { signAccessToken } from '../src/services/tokenService.js';
import {
  calculatePaymentFromQuotation,
  processRazorpayWebhook,
} from '../src/services/paymentService.js';
import {
  createCoordinatorOrderSchema,
  createPublicOrderSchema,
  verifyPaymentSchema,
} from '../src/validators/paymentValidator.js';

function startTestServer(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('calculatePaymentFromQuotation computes full, advance, and balance amounts in subunits', () => {
  const quote = {
    totalAmount: 12500.5,
    paidAmount: 0,
    remainingBalance: 12500.5,
    advanceAllowed: true,
    advanceAmount: 3750.15,
    currency: 'USD',
    status: 'sent_to_patient',
    paymentStatus: 'unpaid',
    validUntil: new Date(Date.now() + 86400_000),
  };

  assert.deepEqual(calculatePaymentFromQuotation(quote, 'full'), {
    amount: 12500.5,
    amountSubunits: 1250050,
    currency: 'USD',
  });

  assert.deepEqual(calculatePaymentFromQuotation(quote, 'advance'), {
    amount: 3750.15,
    amountSubunits: 375015,
    currency: 'USD',
  });

  const partiallyPaidQuote = {
    ...quote,
    paidAmount: 3750.15,
    remainingBalance: 8750.35,
    paymentStatus: 'advance_paid',
  };

  assert.deepEqual(calculatePaymentFromQuotation(partiallyPaidQuote, 'balance'), {
    amount: 8750.35,
    amountSubunits: 875035,
    currency: 'USD',
  });
});

test('calculatePaymentFromQuotation rejects invalid states, disabled advance, and duplicate payments', () => {
  const base = {
    totalAmount: 5000,
    paidAmount: 0,
    advanceAllowed: false,
    advanceAmount: 0,
    currency: 'INR',
    status: 'sent_to_patient',
    paymentStatus: 'unpaid',
    validUntil: new Date(Date.now() + 86400_000),
  };

  assert.throws(() => calculatePaymentFromQuotation(base, 'advance'), { status: 400 });
  assert.throws(() => calculatePaymentFromQuotation(base, 'balance'), { status: 400 });

  assert.throws(
    () => calculatePaymentFromQuotation({ ...base, status: 'cancelled' }, 'full'),
    { status: 400 }
  );

  assert.throws(
    () => calculatePaymentFromQuotation({ ...base, validUntil: new Date(Date.now() - 1000) }, 'full'),
    { status: 400 }
  );

  assert.throws(
    () =>
      calculatePaymentFromQuotation(
        { ...base, advanceAllowed: true, advanceAmount: 1500, paidAmount: 1500, paymentStatus: 'advance_paid' },
        'advance'
      ),
    { status: 409 }
  );

  assert.throws(
    () =>
      calculatePaymentFromQuotation(
        { ...base, advanceAllowed: true, advanceAmount: 1500, paidAmount: 1500, paymentStatus: 'advance_paid' },
        'full'
      ),
    { status: 409 }
  );

  assert.throws(
    () =>
      calculatePaymentFromQuotation(
        { ...base, paidAmount: 5000, paymentStatus: 'fully_paid' },
        'balance'
      ),
    { status: 409 }
  );
});

test('payment validators reject client-supplied amounts and malformed payloads', () => {
  assert.equal(
    createCoordinatorOrderSchema.safeParse({
      quotationId: '65f000000000000000000001',
      paymentKind: 'advance',
    }).success,
    true
  );

  assert.equal(
    createCoordinatorOrderSchema.safeParse({
      quotationId: 'not-an-object-id',
      paymentKind: 'advance',
    }).success,
    false
  );

  assert.equal(
    createPublicOrderSchema.safeParse({
      quoteRef: 'QUO-1234',
      enquiryRef: 'MED-1234',
      paymentKind: 'full',
      amount: 1, // rejected by strict()
    }).success,
    false
  );

  assert.equal(
    verifyPaymentSchema.safeParse({
      razorpay_order_id: 'order_123',
      razorpay_payment_id: 'pay_456',
      razorpay_signature: '',
    }).success,
    false
  );
});

test('processRazorpayWebhook rejects missing buffer/signature and invalid HMAC signature', async () => {
  const secret = 'whsec_test_secret_12345';
  const rawBody = Buffer.from(JSON.stringify({ event: 'payment.captured' }), 'utf8');

  await assert.rejects(
    () =>
      processRazorpayWebhook({
        rawBodyBuffer: rawBody,
        signature: '',
        webhookSecretOverride: secret,
      }),
    { status: 400 }
  );

  await assert.rejects(
    () =>
      processRazorpayWebhook({
        rawBodyBuffer: '{"event":"payment.captured"}',
        signature: 'deadbeef',
        webhookSecretOverride: secret,
      }),
    { status: 400 }
  );

  await assert.rejects(
    () =>
      processRazorpayWebhook({
        rawBodyBuffer: rawBody,
        signature: crypto.createHmac('sha256', 'wrong_secret').update(rawBody).digest('hex'),
        webhookSecretOverride: secret,
      }),
    { status: 401 }
  );
});

test('coordinator payment routes require authentication and webhook route validates raw signature', async () => {
  const prevWebhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  process.env.RAZORPAY_WEBHOOK_SECRET = 'whsec_route_test_secret';

  const app = createApp({
    PORT: 5000,
    NODE_ENV: 'test',
    CLIENT_ORIGIN: 'http://localhost:5173',
    JWT_SECRET: 'test-jwt-secret-key-at-least-32-chars',
    JWT_ACCESS_EXPIRES_IN: '15m',
    JWT_REFRESH_EXPIRES_IN: '7d',
  });

  const { server, baseUrl } = await startTestServer(app);
  try {
    const unauthOrderRes = await fetch(`${baseUrl}/api/v1/coordinator/payments/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quotationId: '65f000000000000000000001',
        paymentKind: 'advance',
      }),
    });
    assert.equal(unauthOrderRes.status, 401);

    const unauthTxRes = await fetch(`${baseUrl}/api/v1/coordinator/payments/transactions`);
    assert.equal(unauthTxRes.status, 401);

    const token = signAccessToken(
      { _id: '507f1f77bcf86cd799439011', role: 'medical_coordinator', email: 'coord@example.com' },
      'test-jwt-secret-key-at-least-32-chars',
      '15m'
    );

    const invalidOrderRes = await fetch(`${baseUrl}/api/v1/coordinator/payments/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ quotationId: 'bad-id', paymentKind: 'advance' }),
    });
    assert.equal(invalidOrderRes.status, 400);

    const publicInvalidVerify = await fetch(`${baseUrl}/api/v1/payments/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ razorpay_order_id: 'order_1' }),
    });
    assert.equal(publicInvalidVerify.status, 400);

    const rawWebhookPayload = JSON.stringify({ event: 'payment.captured', payload: {} });
    const badWebhookRes = await fetch(`${baseUrl}/api/v1/webhooks/razorpay`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-razorpay-signature': '00000000000000000000000000000000',
      },
      body: rawWebhookPayload,
    });
    assert.equal(badWebhookRes.status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    if (prevWebhookSecret === undefined) {
      delete process.env.RAZORPAY_WEBHOOK_SECRET;
    } else {
      process.env.RAZORPAY_WEBHOOK_SECRET = prevWebhookSecret;
    }
  }
});
