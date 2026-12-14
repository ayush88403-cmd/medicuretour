import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { getEnvConfig } from './config/env.js';
import { createRequestLogger } from './middleware/requestLogger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import coordinatorRoutes from './routes/coordinatorRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import invoiceRoutes from './routes/invoiceRoutes.js';
import refundRoutes from './routes/refundRoutes.js';
import webhookRoutes from './routes/webhookRoutes.js';

export function createApp(customConfig = {}) {
  const env = { ...getEnvConfig(), ...customConfig };
  const app = express();

  app.set('trust proxy', 1);

  app.use(helmet());

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (env.corsAllowlist.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error(`CORS policy: Origin "${origin}" is not allowed.`));
      },
      credentials: true,
    })
  );

  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 250,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.use(createRequestLogger(env.NODE_ENV));

  // Mount raw-body webhooks BEFORE express.json() so HMAC verification uses untouched bytes
  app.use('/api/v1/webhooks', webhookRoutes);

  app.use(cookieParser());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  app.use('/', healthRoutes);
  app.use('/api/v1', healthRoutes);
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1', publicRoutes);
  app.use('/api/v1/payments', paymentRoutes);
  app.use('/api/v1/invoices', invoiceRoutes);
  app.use('/api/v1/refunds', refundRoutes);
  app.use('/api/v1/coordinator', coordinatorRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
