import mongoose, { Schema, Document } from "mongoose";

export interface IUserDocument extends Document {
  googleId?: string;
  nombre: string;
  email: string;
  password: string;
  rol: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUserDocument>(
  {
    googleId: { type: String, sparse: true },
    nombre: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, default: "" },
    rol: { type: String, default: "user" },
  },
  { timestamps: true }
);

export const UserModel = mongoose.model<IUserDocument>("User", userSchema);
