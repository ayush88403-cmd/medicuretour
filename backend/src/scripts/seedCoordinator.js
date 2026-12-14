import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { getEnvConfig } from '../config/env.js';
import { User } from '../models/index.js';

const seedSchema = z.object({
  name: z.string().trim().min(2, 'INITIAL_COORDINATOR_NAME must be at least 2 characters'),
  email: z.string().trim().toLowerCase().email('INITIAL_COORDINATOR_EMAIL must be a valid email'),
  password: z
    .string()
    .min(12, 'INITIAL_COORDINATOR_PASSWORD must be at least 12 characters for security')
    .max(128),
  role: z
    .enum(['super_admin', 'medical_coordinator', 'travel_coordinator'])
    .default('super_admin'),
});

async function seedCoordinator() {
  const env = getEnvConfig();
  const parsed = seedSchema.safeParse({
    name: process.env.INITIAL_COORDINATOR_NAME || process.env.INITIAL_ADMIN_NAME || '',
    email: process.env.INITIAL_COORDINATOR_EMAIL || process.env.INITIAL_ADMIN_EMAIL || '',
    password:
      process.env.INITIAL_COORDINATOR_PASSWORD || process.env.INITIAL_ADMIN_PASSWORD || '',
    role: process.env.INITIAL_COORDINATOR_ROLE || 'super_admin',
  });

  if (!parsed.success) {
    console.error('[seed] Invalid or missing coordinator environment variables:');
    for (const issue of parsed.error.issues) {
      console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
    }
    process.exit(1);
  }

  const { name, email, password, role } = parsed.data;

  await connectDatabase(env.MONGODB_URI);

  const existing = await User.findOne({ email });
  if (existing) {
    console.info(`[seed] Coordinator already exists (${email}, role=${existing.role}). No overwrite performed.`);
    await disconnectDatabase();
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({
    name,
    email,
    passwordHash,
    role,
    active: true,
  });

  console.info(`[seed] Created initial coordinator account (${email}, role=${role}).`);
  await disconnectDatabase();
}

seedCoordinator().catch(async (err) => {
  console.error(`[seed] Failed: ${err.message}`);
  await disconnectDatabase().catch(() => {});
  process.exit(1);
});
