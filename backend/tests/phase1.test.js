import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { z } from 'zod';
import { createApp } from '../src/app.js';
import { connectDatabase, getDatabaseHealth, validateMongoUri } from '../src/config/db.js';
import { parseCorsAllowlist, validateStartupEnv } from '../src/config/env.js';
import { validate } from '../src/middleware/validate.js';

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

test('validateStartupEnv flags missing or placeholder secrets', () => {
  const result = validateStartupEnv({
    MONGODB_URI: '',
    JWT_SECRET: 'replace-with-a-64-char-random-secret',
  });
  assert.equal(result.valid, false);
  assert.deepEqual(result.missing, ['MONGODB_URI', 'JWT_SECRET']);
});

test('parseCorsAllowlist splits and trims multiple origins', () => {
  const list = parseCorsAllowlist(' http://localhost:5173 , https://medicuretour-2a6g.vercel.app ');
  assert.deepEqual(list, ['http://localhost:5173', 'https://medicuretour-2a6g.vercel.app']);
});

test('health, readiness, CORS allowlist, validation, and 404 handling work accurately', async () => {
  const app = createApp({
    NODE_ENV: 'test',
    corsAllowlist: ['https://medicuretour-2a6g.vercel.app'],
  });

  // Mount a temporary validation test route on the express app before error middleware?
  // Note: we test validation directly via middleware + live routes on app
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
    const readyJson = await readyRes.json();
    assert.equal(readyJson.status, 'unavailable');

    // 3. Allowed CORS origin gets Access-Control-Allow-Origin
    const allowedOriginRes = await fetch(`${baseUrl}/health`, {
      headers: { Origin: 'https://medicuretour-2a6g.vercel.app' },
    });
    assert.equal(
      allowedOriginRes.headers.get('access-control-allow-origin'),
      'https://medicuretour-2a6g.vercel.app'
    );

    // 4. Disallowed CORS origin is rejected with 403
    const blockedOriginRes = await fetch(`${baseUrl}/health`, {
      headers: { Origin: 'https://unauthorized.example.com' },
    });
    assert.equal(blockedOriginRes.status, 403);

    // 5. Unknown route returns structured 404
    const notFoundRes = await fetch(`${baseUrl}/api/v1/does-not-exist`);
    assert.equal(notFoundRes.status, 404);
    const notFoundJson = await notFoundRes.json();
    assert.match(notFoundJson.message, /Route not found/);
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
