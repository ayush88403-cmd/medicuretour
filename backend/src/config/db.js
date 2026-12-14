import mongoose from 'mongoose';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersRegistered = false;

function registerConnectionListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    console.info(`[db] MongoDB connected (${mongoose.connection.host}/${mongoose.connection.name})`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[db] MongoDB disconnected');
  });

  mongoose.connection.on('error', (err) => {
    console.error(`[db] MongoDB connection error: ${err.message}`);
  });
}

export function validateMongoUri(mongoUri) {
  if (!mongoUri || typeof mongoUri !== 'string' || !mongoUri.trim()) {
    throw new Error('MONGODB_URI is missing. Configure a valid MongoDB Atlas URI in backend/.env.');
  }

  const trimmed = mongoUri.trim();
  const hasPlaceholder = /<(user|username|password|cluster|cluster-host)>/i.test(trimmed);
  if (hasPlaceholder) {
    throw new Error(
      'MONGODB_URI still contains placeholder brackets (<username>/<password>/<cluster>). Replace with real MongoDB Atlas credentials.'
    );
  }

  if (!trimmed.startsWith('mongodb://') && !trimmed.startsWith('mongodb+srv://')) {
    throw new Error('MONGODB_URI must start with mongodb:// or mongodb+srv://');
  }

  return trimmed;
}

export async function connectDatabase(mongoUri) {
  const validUri = validateMongoUri(mongoUri);
  registerConnectionListeners();

  mongoose.set('strictQuery', true);
  await mongoose.connect(validUri, {
    serverSelectionTimeoutMS: 6000,
    maxPoolSize: 10,
  });

  if (mongoose.connection.readyState !== 1) {
    throw new Error('MongoDB connection did not reach readyState=1 (connected).');
  }

  return mongoose.connection;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export function getDatabaseHealth() {
  const stateCode = mongoose.connection.readyState;
  const connected = stateCode === 1;
  return {
    connected,
    readyState: stateCode,
    state: READY_STATE_LABELS[stateCode] || 'unknown',
    host: connected ? mongoose.connection.host : null,
    name: connected ? mongoose.connection.name : null,
  };
}
