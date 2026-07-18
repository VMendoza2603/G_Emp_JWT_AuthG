import mongoose from "mongoose";

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/auth_db";

export async function connectDatabase(): Promise<void> {
  await mongoose.connect(MONGO_URI);
  console.log("Conectado a MongoDB");
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
