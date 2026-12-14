import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z.string().optional().default(''),
  JWT_SECRET: z.string().optional().default(''),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  CORS_ORIGIN: z
    .string()
    .default('http://localhost:5173,https://medicuretour-2a6g.vercel.app'),
  PRIVATE_MEDICAL_DOCS_DIR: z.string().default('./private_medical_uploads'),
  RAZORPAY_KEY_ID: z.string().optional().default(''),
  RAZORPAY_KEY_SECRET: z.string().optional().default(''),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional().default(''),
});

export function parseCorsAllowlist(rawOrigins) {
  return String(rawOrigins || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function getEnvConfig() {
  const parsed = envSchema.parse(process.env);
  return {
    ...parsed,
    corsAllowlist: parseCorsAllowlist(parsed.CORS_ORIGIN),
    isProduction: parsed.NODE_ENV === 'production',
  };
}

export function validateStartupEnv(config = getEnvConfig()) {
  const missing = [];
  if (!config.MONGODB_URI) missing.push('MONGODB_URI');
  if (
    !config.JWT_SECRET ||
    config.JWT_SECRET.startsWith('replace-with') ||
    config.JWT_SECRET.length < 32
  ) {
    missing.push('JWT_SECRET');
  }
  return {
    valid: missing.length === 0,
    missing,
  };
}
