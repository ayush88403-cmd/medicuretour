import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.jpg', '.jpeg', '.png', '.dcm']);
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'application/dicom',
]);

export function resolvePrivateDocsDir() {
  const dir = path.resolve(
    process.cwd(),
    process.env.PRIVATE_MEDICAL_DOCS_DIR || 'private_medical_uploads'
  );
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

/**
 * Isolated private storage for patient medical reports & scans.
 * NEVER served over express.static and NEVER placed in public folders.
 */
const privateMedicalStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, resolvePrivateDocsDir()),
  filename: (_req, file, cb) => {
    const safeExt = path.extname(file.originalname).toLowerCase().replace(/[^a-z0-9.]/g, '');
    const uniqueName = `${Date.now()}-${crypto.randomUUID()}${safeExt}`;
    cb(null, uniqueName);
  },
});

export function medicalDocumentFileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = String(file.mimetype || '').toLowerCase();

  const isDicomOctetStream = ext === '.dcm' && mime === 'application/octet-stream';
  const validExt = ALLOWED_EXTENSIONS.has(ext);
  const validMime = ALLOWED_MIME_TYPES.has(mime) || isDicomOctetStream;

  if (!validExt || !validMime) {
    const err = new Error(
      'Unsupported medical document type. Allowed formats: PDF, JPG, JPEG, PNG, DCM.'
    );
    err.status = 400;
    return cb(err, false);
  }

  return cb(null, true);
}

export const uploadPrivateMedicalDocs = multer({
  storage: privateMedicalStorage,
  fileFilter: medicalDocumentFileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB per medical document
    files: 6,
  },
});

export async function cleanupUploadedFiles(files = []) {
  await Promise.all(
    (files || []).map((file) =>
      file?.path ? fs.promises.unlink(file.path).catch(() => {}) : Promise.resolve()
    )
  );
}
