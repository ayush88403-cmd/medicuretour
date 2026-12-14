import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { signAccessToken } from '../src/services/tokenService.js';
import {
  MEDICAL_STATUS_TRANSITIONS,
  TRAVEL_STATUS_TRANSITIONS,
  calculateQuotationTotals,
  validateStatusTransition,
} from '../src/services/coordinationService.js';
import {
  assignRecommendationsSchema,
  createQuotationSchema,
  idParamSchema,
  listEnquiriesQuerySchema,
  updateLogisticsSchema,
} from '../src/validators/coordinationValidator.js';

function startTestServer(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('validateStatusTransition permits valid workflow steps and rejects invalid jumps', () => {
  assert.equal(
    validateStatusTransition(
      'New Enquiry — Pending Coordinator Review',
      'Under Coordinator Review',
      MEDICAL_STATUS_TRANSITIONS
    ),
    true
  );

  assert.throws(
    () =>
      validateStatusTransition(
        'New Enquiry — Pending Coordinator Review',
        'Availability Confirmed',
        MEDICAL_STATUS_TRANSITIONS
      ),
    /Invalid status transition/
  );

  assert.throws(
    () =>
      validateStatusTransition(
        'Archived',
        'Under Coordinator Review',
        TRAVEL_STATUS_TRANSITIONS
      ),
    /terminal state/
  );
});

test('calculateQuotationTotals computes server-side total, advance, and balance amounts', () => {
  const split = calculateQuotationTotals({
    lineItems: [
      { category: 'treatment_estimate', description: 'Hospital package', quantity: 1, unitAmount: 4000 },
      { category: 'accommodation', description: 'Hotel stay', quantity: 5, unitAmount: 100 },
      { category: 'airport_transfers', description: 'Pickup & drop', quantity: 1, unitAmount: 100 },
    ],
    advanceAllowed: true,
    advancePercentage: 25,
  });

  assert.equal(split.totalAmount, 4600);
  assert.equal(split.advanceAmount, 1150);
  assert.equal(split.balanceAmount, 3450);

  const fullOnly = calculateQuotationTotals({
    lineItems: [{ category: 'coordination_fee', description: 'Fee', quantity: 1, unitAmount: 500 }],
    advanceAllowed: false,
    advancePercentage: 25,
  });
  assert.equal(fullOnly.totalAmount, 500);
  assert.equal(fullOnly.advanceAmount, 500);
  assert.equal(fullOnly.balanceAmount, 0);
});

test('coordination Zod validators enforce ObjectIds, pagination limits, and quotation payloads', () => {
  assert.equal(idParamSchema.safeParse({ id: 'invalid-id' }).success, false);
  assert.equal(idParamSchema.safeParse({ id: '507f1f77bcf86cd799439011' }).success, true);

  const parsedQuery = listEnquiriesQuerySchema.parse({ page: '2', limit: '15', pathway: 'guided' });
  assert.equal(parsedQuery.page, 2);
  assert.equal(parsedQuery.limit, 15);
  assert.equal(parsedQuery.pathway, 'guided');
  assert.equal(listEnquiriesQuerySchema.safeParse({ limit: 500 }).success, false);

  assert.equal(
    assignRecommendationsSchema.safeParse({
      recommendations: [{ hospitalId: 'not-object-id' }],
    }).success,
    false
  );

  assert.equal(
    updateLogisticsSchema.safeParse({
      visaAssistance: { required: true, status: 'invitation_letter_issued' },
      airportTransfers: { pickupRequired: true, status: 'scheduled' },
    }).success,
    true
  );

  assert.equal(
    createQuotationSchema.safeParse({
      enquiryType: 'medical',
      enquiryId: '507f1f77bcf86cd799439011',
      lineItems: [],
    }).success,
    false
  );
});

test('coordinator routes enforce authentication, role-based access, and ObjectId validation', async () => {
  const secret = 'phase3-test-secret-minimum-32-characters-long';
  const prevSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = secret;

  const app = createApp({ NODE_ENV: 'test', JWT_SECRET: secret });
  const { server, baseUrl } = await startTestServer(app);

  try {
    // 1. Unauthenticated blocked
    const unauth = await fetch(`${baseUrl}/api/v1/coordinator/quotations`);
    assert.equal(unauth.status, 401);

    // 2. Travel coordinator blocked from medical enquiries
    const travelToken = signAccessToken(
      { _id: '507f1f77bcf86cd799439012', email: 'travel@medicuretour.com', role: 'travel_coordinator' },
      { JWT_SECRET: secret, JWT_ACCESS_EXPIRES_IN: '5m' }
    );
    const forbiddenMed = await fetch(`${baseUrl}/api/v1/coordinator/medical-enquiries`, {
      headers: { Authorization: `Bearer ${travelToken}` },
    });
    assert.equal(forbiddenMed.status, 403);

    // 3. Medical coordinator blocked from travel enquiries
    const medToken = signAccessToken(
      { _id: '507f1f77bcf86cd799439013', email: 'med@medicuretour.com', role: 'medical_coordinator' },
      { JWT_SECRET: secret, JWT_ACCESS_EXPIRES_IN: '5m' }
    );
    const forbiddenTravel = await fetch(`${baseUrl}/api/v1/coordinator/travel-enquiries`, {
      headers: { Authorization: `Bearer ${medToken}` },
    });
    assert.equal(forbiddenTravel.status, 403);

    // 4. Invalid ObjectId param returns 400
    const badId = await fetch(`${baseUrl}/api/v1/coordinator/medical-enquiries/bad-id`, {
      headers: { Authorization: `Bearer ${medToken}` },
    });
    assert.equal(badId.status, 400);

    // 5. Invalid status transition payload returns 400
    const badStatus = await fetch(
      `${baseUrl}/api/v1/coordinator/medical-enquiries/507f1f77bcf86cd799439011/status`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${medToken}`,
        },
        body: JSON.stringify({ status: 'NotARealStatus' }),
      }
    );
    assert.equal(badStatus.status, 400);
  } finally {
    process.env.JWT_SECRET = prevSecret;
    await new Promise((r) => server.close(r));
  }
});
