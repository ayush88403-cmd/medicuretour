import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { z } from 'zod';
import { createApp } from '../src/app.js';
import { connectDatabase, getDatabaseHealth, validateMongoUri } from '../src/config/db.js';
import { parseCorsAllowlist, validateStartupEnv } from '../src/config/env.js';
import { validate } from '../src/middleware/validate.js';
import { medicalDocumentFileFilter } from '../src/services/storageService.js';
import {
  generalInquirySchema,
  medicalEnquirySchema,
  travelEnquirySchema,
} from '../src/validators/enquiryValidator.js';

function startTestServer(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${port}`,
      });
    });
  });
}

test('validateMongoUri rejects missing, placeholder, and malformed URIs', () => {
  assert.throws(() => validateMongoUri(''), /MONGODB_URI is missing/);
  assert.throws(
    () => validateMongoUri('mongodb+srv://<username>:<password>@<cluster-host>/medicuretour'),
    /placeholder brackets/
  );
  assert.throws(() => validateMongoUri('postgres://localhost:5432/db'), /must start with/);
});

test('connectDatabase fails clearly on unreachable/invalid MongoDB connection', async () => {
  await assert.rejects(
    () => connectDatabase('mongodb://127.0.0.1:59999/nonexistent?serverSelectionTimeoutMS=500'),
    /ECONNREFUSED|timed out|Server selection/i
  );
  assert.equal(getDatabaseHealth().connected, false);
});

test('validateStartupEnv flags missing, placeholder, or short JWT secrets', () => {
  const result = validateStartupEnv({
    MONGODB_URI: '',
    JWT_SECRET: 'replace-with-a-64-char-random-secret',
  });
  assert.equal(result.valid, false);
  assert.deepEqual(result.missing, ['MONGODB_URI', 'JWT_SECRET']);

  const shortSecretResult = validateStartupEnv({
    MONGODB_URI: 'mongodb://127.0.0.1:27017/test',
    JWT_SECRET: 'too-short',
  });
  assert.equal(shortSecretResult.valid, false);
  assert.deepEqual(shortSecretResult.missing, ['JWT_SECRET']);
});

test('parseCorsAllowlist splits and trims multiple origins', () => {
  const list = parseCorsAllowlist(' http://localhost:5173 , https://medicuretour-2a6g.vercel.app ');
  assert.deepEqual(list, ['http://localhost:5173', 'https://medicuretour-2a6g.vercel.app']);
});

test('enquiry Zod schemas reject invalid payloads and strip unexpected fields', () => {
  const badTravel = travelEnquirySchema.safeParse({
    travelerName: 'A',
    email: 'invalid-email',
    phone: '12',
    destination: '',
  });
  assert.equal(badTravel.success, false);

  const cleanTravel = travelEnquirySchema.parse({
    travelerName: 'John Doe',
    email: 'john@example.com',
    phone: '+44 7700 900111',
    destination: 'Jaipur & Udaipur',
    travelersCount: '3',
    status: 'Confirmed', // injected mass-assignment attempt
    role: 'super_admin',
  });
  assert.equal(cleanTravel.travelersCount, 3);
  assert.equal('status' in cleanTravel, false);
  assert.equal('role' in cleanTravel, false);

  const badMedical = medicalEnquirySchema.safeParse({
    patientName: 'Test',
    email: 'bad',
    country: 'India',
    phone: '123',
    problemSummary: 'short',
  });
  assert.equal(badMedical.success, false);

  const badGeneral = generalInquirySchema.safeParse({
    fullName: 'X',
    email: 'bad',
    phone: '123',
    notes: 'hi',
  });
  assert.equal(badGeneral.success, false);
});

test('medicalDocumentFileFilter allows safe medical document formats and rejects executables/HTML/SVG', () => {
  const check = (originalname, mimetype) =>
    new Promise((resolve) => {
      medicalDocumentFileFilter({}, { originalname, mimetype }, (err, accepted) => {
        resolve({ err, accepted });
      });
    });

  return Promise.all([
    check('report.pdf', 'application/pdf').then((r) => assert.equal(r.accepted, true)),
    check('scan.jpg', 'image/jpeg').then((r) => assert.equal(r.accepted, true)),
    check('xray.png', 'image/png').then((r) => assert.equal(r.accepted, true)),
    check('mri.dcm', 'application/dicom').then((r) => assert.equal(r.accepted, true)),
    check('malware.exe', 'application/x-msdownload').then((r) => {
      assert.equal(r.accepted, false);
      assert.equal(r.err.status, 400);
    }),
    check('payload.html', 'text/html').then((r) => {
      assert.equal(r.accepted, false);
      assert.equal(r.err.status, 400);
    }),
    check('xss.svg', 'image/svg+xml').then((r) => {
      assert.equal(r.accepted, false);
      assert.equal(r.err.status, 400);
    }),
    check('spoof.pdf', 'text/html').then((r) => {
      assert.equal(r.accepted, false);
      assert.equal(r.err.status, 400);
    }),
  ]);
});

test('health, readiness, CORS, invalid enquiry 400s, upload filter 400s, and auth guards work', async () => {
  const app = createApp({
    NODE_ENV: 'test',
    corsAllowlist: ['https://medicuretour-2a6g.vercel.app'],
  });

  const { server, baseUrl } = await startTestServer(app);

  try {
    // 1. Liveness reports disconnected honestly
    const healthRes = await fetch(`${baseUrl}/api/v1/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.status, 'degraded');
    assert.equal(healthJson.database.connected, false);

    // 2. Readiness returns 503 when MongoDB is not connected
    const readyRes = await fetch(`${baseUrl}/api/v1/health/ready`);
    assert.equal(readyRes.status, 503);

    // 3. Allowed vs disallowed CORS origin
    const allowedOriginRes = await fetch(`${baseUrl}/health`, {
      headers: { Origin: 'https://medicuretour-2a6g.vercel.app' },
    });
    assert.equal(
      allowedOriginRes.headers.get('access-control-allow-origin'),
      'https://medicuretour-2a6g.vercel.app'
    );
    const blockedOriginRes = await fetch(`${baseUrl}/health`, {
      headers: { Origin: 'https://unauthorized.example.com' },
    });
    assert.equal(blockedOriginRes.status, 403);

    // 4. Invalid travel enquiry returns 400 Zod validation errors
    const badTravelRes = await fetch(`${baseUrl}/api/v1/travel-enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ travelerName: 'A', email: 'not-email' }),
    });
    assert.equal(badTravelRes.status, 400);
    const badTravelJson = await badTravelRes.json();
    assert.equal(badTravelJson.message, 'Request validation failed');

    // 5. Invalid medical enquiry returns 400 Zod validation errors
    const badMedForm = new FormData();
    badMedForm.append('patientName', 'J');
    badMedForm.append('email', 'bad');
    const badMedRes = await fetch(`${baseUrl}/api/v1/medical-enquiries`, {
      method: 'POST',
      body: badMedForm,
    });
    assert.equal(badMedRes.status, 400);

    // 6. Disallowed medical upload (.exe) is rejected with 400
    const badUploadForm = new FormData();
    badUploadForm.append('patientName', 'Jane Doe');
    badUploadForm.append('email', 'jane@example.com');
    badUploadForm.append('country', 'UK');
    badUploadForm.append('phone', '+44 7700 900111');
    badUploadForm.append('problemSummary', 'Cardiac consultation request');
    badUploadForm.append(
      'medicalDocuments',
      new Blob(['MZ'], { type: 'application/x-msdownload' }),
      'virus.exe'
    );
    const badUploadRes = await fetch(`${baseUrl}/api/v1/medical-enquiries`, {
      method: 'POST',
      body: badUploadForm,
    });
    assert.equal(badUploadRes.status, 400);

    // 7. Protected coordinator route rejects unauthenticated access
    const unauthRes = await fetch(`${baseUrl}/api/v1/coordinator/medical-enquiries`);
    assert.equal(unauthRes.status, 401);

    // 8. Unknown route returns structured 404
    const notFoundRes = await fetch(`${baseUrl}/api/v1/does-not-exist`);
    assert.equal(notFoundRes.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('validate middleware returns 400 with structured field errors on invalid body', () => {
  const mw = validate({
    body: z.object({ email: z.string().email() }),
  });

  const req = { body: { email: 'not-an-email' }, query: {}, params: {} };
  let statusCode = 200;
  let jsonBody = null;
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      jsonBody = payload;
      return this;
    },
  };

  mw(req, res, () => {
    assert.fail('next() should not be called on invalid payload');
  });

  assert.equal(statusCode, 400);
  assert.equal(jsonBody.message, 'Request validation failed');
  assert.equal(jsonBody.errors[0].path, 'email');
});
