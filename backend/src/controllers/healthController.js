import { getDatabaseHealth } from '../config/db.js';
import { getEnvConfig } from '../config/env.js';

export function getLivenessHealth(_req, res) {
  const db = getDatabaseHealth();
  const env = getEnvConfig();

  res.status(200).json({
    status: db.connected ? 'ok' : 'degraded',
    service: 'medicuretour-api',
    environment: env.NODE_ENV,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    database: db,
  });
}

export function getReadinessHealth(_req, res) {
  const db = getDatabaseHealth();

  if (!db.connected) {
    return res.status(503).json({
      status: 'unavailable',
      service: 'medicuretour-api',
      message: 'Database is not connected',
      database: db,
    });
  }

  return res.status(200).json({
    status: 'ready',
    service: 'medicuretour-api',
    database: db,
  });
}
