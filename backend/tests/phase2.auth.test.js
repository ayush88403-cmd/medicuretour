import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import { authenticateJwt, requireRole } from '../src/middleware/auth.js';
import { getEnvConfig } from '../src/config/env.js';
import {
  REFRESH_COOKIE_NAME,
  getRefreshCookieOptions,
  hashRefreshToken,
  signAccessToken,
} from '../src/services/tokenService.js';

function startTestServer(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('short-lived access token expires and is rejected by authenticateJwt', async () => {
  const secret = 'test-access-token-secret-must-be-at-least-32-chars';
  const prevSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = secret;

  try {
    const token = signAccessToken(
      { _id: '507f1f77bcf86cd799439011', email: 'coord@medicuretour.com', role: 'medical_coordinator' },
      { JWT_SECRET: secret, JWT_ACCESS_EXPIRES_IN: '1s' }
    );

    const decodedNow = jwt.verify(token, secret);
    assert.equal(decodedNow.type, 'access');

    await new Promise((r) => setTimeout(r, 1150));

    let statusCode = 200;
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json() {
        return this;
      },
    };
    authenticateJwt(req, res, () => assert.fail('Expired access token should not pass'));
    assert.equal(statusCode, 401);
  } finally {
    process.env.JWT_SECRET = prevSecret;
  }
});

test('authenticateJwt rejects non-access token types', () => {
  const secret = 'test-access-token-secret-must-be-at-least-32-chars';
  const prevSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = secret;

  try {
    const nonAccessToken = jwt.sign({ sub: '123', type: 'refresh' }, secret, { expiresIn: '5m' });
    let statusCode = 200;
    const req = { headers: { authorization: `Bearer ${nonAccessToken}` } };
    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json() {
        return this;
      },
    };
    authenticateJwt(req, res, () => assert.fail('Non-access token must be rejected'));
    assert.equal(statusCode, 401);
  } finally {
    process.env.JWT_SECRET = prevSecret;
  }
});

test('requireRole enforces coordinator roles and permits super_admin', () => {
  const mw = requireRole('medical_coordinator');
  let status = 200;
  let passed = false;

  mw(
    { user: { role: 'travel_coordinator' } },
    {
      status(c) {
        status = c;
        return this;
      },
      json() {
        return this;
      },
    },
    () => {
      passed = true;
    }
  );
  assert.equal(passed, false);
  assert.equal(status, 403);

  passed = false;
  mw({ user: { role: 'super_admin' } }, {}, () => {
    passed = true;
  });
  assert.equal(passed, true);
});

test('refresh cookie options set HttpOnly, SameSite, and Secure in production', () => {
  const devOpts = getRefreshCookieOptions({ NODE_ENV: 'development', isProduction: false });
  assert.equal(devOpts.httpOnly, true);
  assert.equal(devOpts.secure, false);
  assert.equal(devOpts.sameSite, 'lax');
  assert.equal(devOpts.path, '/api/v1/auth');

  const prodOpts = getRefreshCookieOptions({ NODE_ENV: 'production', isProduction: true });
  assert.equal(prodOpts.httpOnly, true);
  assert.equal(prodOpts.secure, true);
  assert.equal(prodOpts.sameSite, 'none');
});

test('hashRefreshToken produces deterministic SHA-256 hex digest without storing plaintext', () => {
  const raw = 'secret-refresh-token-value';
  const digest = hashRefreshToken(raw);
  assert.equal(digest.length, 64);
  assert.notEqual(digest, raw);
  assert.equal(digest, hashRefreshToken(raw));
});

test('auth routes validate login inputs and protect /me without leaking internals', async () => {
  const app = createApp({ NODE_ENV: 'test' });
  const { server, baseUrl } = await startTestServer(app);

  try {
    const badLogin = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'bad', password: '123' }),
    });
    assert.equal(badLogin.status, 400);

    const noTokenMe = await fetch(`${baseUrl}/api/v1/auth/me`);
    assert.equal(noTokenMe.status, 401);

    const noCookieRefresh = await fetch(`${baseUrl}/api/v1/auth/refresh`, { method: 'POST' });
    assert.equal(noCookieRefresh.status, 401);
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('bcrypt password verification handles valid and invalid passwords accurately', async () => {
  const hash = await bcrypt.hash('StrongCoordinatorPass!2026', 10);
  assert.equal(await bcrypt.compare('StrongCoordinatorPass!2026', hash), true);
  assert.equal(await bcrypt.compare('WrongPassword123', hash), false);
});
