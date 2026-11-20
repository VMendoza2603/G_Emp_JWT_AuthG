import mongoose from "mongoose";
import { config } from "../../config/env";

// Envuelve en $eq cualquier objeto con operadores que llegue desde la entrada del usuario
// (protección contra inyección NoSQL). Los operadores propios se marcan con mongoose.trusted().
mongoose.set("sanitizeFilter", true);
mongoose.set("strictQuery", true);

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const globalCache = globalThis as unknown as { __mongoose?: Cache };
const cache: Cache = globalCache.__mongoose ?? (globalCache.__mongoose = { conn: null, promise: null });

// Conexión reutilizada entre invocaciones serverless (Vercel)
export async function connectDatabase(uri: string = config.mongoUri): Promise<typeof mongoose> {
  if (cache.conn) return cache.conn;
  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 10000, maxPoolSize: 10 })
      .catch((error) => {
        cache.promise = null;
        throw error;
      });
  }
  cache.conn = await cache.promise;
  return cache.conn;
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  cache.conn = null;
  cache.promise = null;
}
