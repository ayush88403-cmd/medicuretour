import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';

const privateDir = path.resolve(
  process.cwd(),
  process.env.PRIVATE_MEDICAL_DOCS_DIR || 'private_medical_uploads'
);

if (!fs.existsSync(privateDir)) {
  fs.mkdirSync(privateDir, { recursive: true });
}

/**
 * Isolated private storage for patient medical reports & scans.
 * NEVER served over express.static and NEVER placed in the public Media Library.
 */
const privateMedicalStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, privateDir),
  filename: (_req, file, cb) => {
    const safeExt = path.extname(file.originalname).replace(/[^a-zA-Z0-9.]/g, '');
    const uniqueName = `${Date.now()}-${crypto.randomUUID()}${safeExt}`;
    cb(null, uniqueName);
  },
});

export const uploadPrivateMedicalDocs = multer({
  storage: privateMedicalStorage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB per medical file
    files: 6,
  },
});

/**
 * Adapter hook for Cloudinary / S3 public Media Library uploads.
 */
export async function registerPublicMediaAsset({ title, folder, url, mobileUrl, alt, attribution, license }) {
  return {
    title,
    folder,
    url,
    mobileUrl: mobileUrl || url,
    alt,
    attribution,
    license,
  };
}
