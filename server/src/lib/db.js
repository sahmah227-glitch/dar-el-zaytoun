import mongoose from "mongoose";

const DEFAULT_URI = "mongodb://127.0.0.1:27017/restaurant";

/** Next reloads modules in development, so the connection is cached on globalThis */
const cache = (globalThis.__mongoCache ||= { conn: null, promise: null });

export function getMongoUri() {
  return process.env.MONGODB_URI || DEFAULT_URI;
}

export async function connectDb() {
  if (cache.conn) return cache.conn;

  if (!cache.promise) {
    mongoose.set("strictQuery", true);
    cache.promise = mongoose.connect(getMongoUri(), {
      bufferCommands: false,
      serverSelectionTimeoutMS: 6000,
    });
  }

  try {
    cache.conn = await cache.promise;
  } catch (error) {
    cache.promise = null;
    throw error;
  }

  return cache.conn;
}
