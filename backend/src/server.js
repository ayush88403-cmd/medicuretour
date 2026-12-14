import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { getEnvConfig, validateStartupEnv } from './config/env.js';

async function startServer() {
  const env = getEnvConfig();
  const envCheck = validateStartupEnv(env);

  if (!envCheck.valid) {
    console.error(
      `[startup] Missing or placeholder required environment variables: ${envCheck.missing.join(', ')}`
    );
    console.error('[startup] Copy backend/.env.example to backend/.env and configure real values.');
    process.exit(1);
  }

  await connectDatabase(env.MONGODB_URI);

  const app = createApp(env);
  const server = app.listen(env.PORT, () => {
    console.info(
      `[server] MedicureTour API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`
    );
  });

  const shutdown = async (signal) => {
    console.info(`[server] ${signal} received. Closing HTTP server and database connection...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error(`[startup] Failed to start MedicureTour backend: ${err.message}`);
  process.exit(1);
});
