import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { getEnvConfig } from '../config/env.js';
import { RefreshToken, User } from '../models/index.js';

export const REFRESH_COOKIE_NAME = 'mt_refresh_token';

export function hashRefreshToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

export function generateOpaqueToken() {
  return crypto.randomBytes(48).toString('hex');
}

export function signAccessToken(user, customJwtConfig = {}) {
  const env = { ...getEnvConfig(), ...customJwtConfig };
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
      type: 'access',
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN }
  );
}

export function getRefreshCookieOptions(customConfig = {}) {
  const env = { ...getEnvConfig(), ...customConfig };
  const maxAgeMs = env.JWT_REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000;

  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/api/v1/auth',
    maxAge: maxAgeMs,
  };
}

export async function issueTokenPair({ user, req, customConfig = {} }) {
  const env = { ...getEnvConfig(), ...customConfig };
  const accessToken = signAccessToken(user, env);
  const rawRefreshToken = generateOpaqueToken();
  const tokenHash = hashRefreshToken(rawRefreshToken);
  const familyId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + env.JWT_REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000);

  await RefreshToken.create({
    userId: user._id,
    tokenHash,
    familyId,
    expiresAt,
    createdByIp: req.ip || '',
    userAgent: String(req.headers['user-agent'] || '').slice(0, 250),
  });

  return {
    accessToken,
    rawRefreshToken,
    cookieOptions: getRefreshCookieOptions(env),
  };
}

export async function rotateRefreshToken({ rawRefreshToken, req, customConfig = {} }) {
  if (!rawRefreshToken) {
    const err = new Error('Refresh token missing.');
    err.status = 401;
    throw err;
  }

  const incomingHash = hashRefreshToken(rawRefreshToken);
  const existing = await RefreshToken.findOne({ tokenHash: incomingHash });

  if (!existing) {
    const err = new Error('Invalid refresh token.');
    err.status = 401;
    throw err;
  }

  // Reuse detection: if an already-revoked refresh token is presented, revoke the whole family
  if (existing.revokedAt) {
    await RefreshToken.updateMany(
      { familyId: existing.familyId, revokedAt: null },
      { $set: { revokedAt: new Date(), revokedReason: 'refresh_token_reuse_detected' } }
    );
    const err = new Error('Refresh token reuse detected. Session revoked.');
    err.status = 401;
    throw err;
  }

  if (existing.expiresAt <= new Date()) {
    existing.revokedAt = new Date();
    existing.revokedReason = 'expired';
    await existing.save();

    const err = new Error('Refresh token expired.');
    err.status = 401;
    throw err;
  }

  const user = await User.findById(existing.userId);
  if (!user || !user.active) {
    existing.revokedAt = new Date();
    existing.revokedReason = 'user_inactive';
    await existing.save();

    const err = new Error('Coordinator account is inactive or unavailable.');
    err.status = 401;
    throw err;
  }

  const env = { ...getEnvConfig(), ...customConfig };
  const nextRawRefreshToken = generateOpaqueToken();
  const nextTokenHash = hashRefreshToken(nextRawRefreshToken);
  const nextExpiresAt = new Date(Date.now() + env.JWT_REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000);

  existing.revokedAt = new Date();
  existing.revokedReason = 'rotated';
  existing.replacedByTokenHash = nextTokenHash;
  await existing.save();

  await RefreshToken.create({
    userId: user._id,
    tokenHash: nextTokenHash,
    familyId: existing.familyId,
    expiresAt: nextExpiresAt,
    createdByIp: req.ip || '',
    userAgent: String(req.headers['user-agent'] || '').slice(0, 250),
  });

  const accessToken = signAccessToken(user, env);

  return {
    user,
    accessToken,
    rawRefreshToken: nextRawRefreshToken,
    cookieOptions: getRefreshCookieOptions(env),
  };
}

export async function revokeRefreshToken(rawRefreshToken, reason = 'logout') {
  if (!rawRefreshToken) return;
  const incomingHash = hashRefreshToken(rawRefreshToken);
  const existing = await RefreshToken.findOne({ tokenHash: incomingHash });
  if (!existing) return;

  await RefreshToken.updateMany(
    { familyId: existing.familyId, revokedAt: null },
    { $set: { revokedAt: new Date(), revokedReason: reason } }
  );
}
