import mongoose from 'mongoose';
import env from './env.js';

/**
 * Connect to MongoDB using Mongoose.
 * Exits the process on connection failure in production-style setups.
 */
export async function connectDatabase() {
  try {
    const conn = await mongoose.connect(env.mongodbUri);
    console.log(`[db] MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error('[db] Connection error:', error.message);
    throw error;
  }
}

/** Graceful shutdown helper for SIGTERM/SIGINT */
export async function disconnectDatabase() {
  await mongoose.disconnect();
  console.log('[db] MongoDB disconnected');
}
