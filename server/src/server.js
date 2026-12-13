import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  await connectDatabase(process.env.MONGODB_URI);
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`MedicureTour API listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start MedicureTour server:', err.message);
  process.exit(1);
});
