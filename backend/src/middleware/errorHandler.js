import mongoose from 'mongoose';
import multer from 'multer';
import { ZodError } from 'zod';

export function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: 'Validation error',
      errors: err.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      message: `File upload error: ${err.message}`,
    });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({
      message: 'Database schema validation failed',
      errors: Object.values(err.errors).map((e) => ({
        path: e.path,
        message: e.message,
      })),
    });
  }

  if (err?.code === 11000) {
    const duplicateFields = Object.keys(err.keyPattern || {});
    return res.status(409).json({
      message: `Duplicate record for field(s): ${duplicateFields.join(', ') || 'unique key'}`,
    });
  }

  if (err?.message?.startsWith('CORS policy:')) {
    return res.status(403).json({
      message: err.message,
    });
  }

  const status = err.status || err.statusCode || 500;
  const isProd = process.env.NODE_ENV === 'production';

  if (status >= 500) {
    console.error('[api:error]', err.stack || err.message);
  }

  return res.status(status).json({
    message: status >= 500 && isProd ? 'Internal server error' : err.message || 'Internal server error',
  });
}
