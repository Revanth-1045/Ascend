import fs from 'fs/promises';
import path from 'path';
import mongoose from 'mongoose';

let memoryServer = null;
let usingLocalManagedDb = false;

export const isInMemoryDB = () => usingLocalManagedDb;

const startLocalManagedMongo = async () => {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const isWatchMode = process.execArgv.includes('--watch');
  const shouldPersist = process.env.PERSIST_LOCAL_DB === 'true' && !isWatchMode;

  if (shouldPersist) {
    const dbPath = path.resolve(process.cwd(), '.data', 'db');
    await fs.mkdir(dbPath, { recursive: true });
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbPath,
        storageEngine: 'wiredTiger',
      },
    });
    console.log('Using persistent local MongoDB (.data/db)');
  } else {
    memoryServer = await MongoMemoryServer.create();
    console.log('Using in-memory MongoDB instance');
  }

  usingLocalManagedDb = true;
  return memoryServer.getUri();
};

export const connectDB = async () => {
  try {
    let uri = process.env.MONGO_URI;

    if (process.env.USE_IN_MEMORY_DB === 'true') {
      uri = await startLocalManagedMongo();
      console.log('Using persistent local MongoDB (.data/db) for development');
    }

    if (!uri) {
      throw new Error('MONGO_URI is not defined in environment variables');
    }

    const isLocalUri = uri.includes('127.0.0.1') || uri.includes('localhost');
    try {
      const conn = await mongoose.connect(
        uri,
        isLocalUri && !usingLocalManagedDb ? { serverSelectionTimeoutMS: 3000 } : {}
      );
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return conn;
    } catch (connErr) {
      if (process.env.NODE_ENV !== 'production' && isLocalUri && !usingLocalManagedDb) {
        console.warn(
          `Local MongoDB unavailable (${connErr.message}). Starting persistent local MongoDB (.data/db)...`
        );
        uri = await startLocalManagedMongo();
        const conn = await mongoose.connect(uri);
        console.log(`Persistent local MongoDB connected: ${conn.connection.host}`);
        return conn;
      }
      throw connErr;
    }
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};
