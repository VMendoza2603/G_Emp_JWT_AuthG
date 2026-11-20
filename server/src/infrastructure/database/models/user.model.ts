import mongoose, { Schema, Document } from "mongoose";

export const ROLES = ["admin", "user"] as const;
export type Rol = (typeof ROLES)[number];

export interface IUserDocument extends Document {
  googleId?: string;
  nombre: string;
  email: string;
  password: string;
  rol: Rol;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUserDocument>(
  {
    googleId: { type: String, sparse: true, unique: true },
    nombre: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Vacío en cuentas de Google: no pueden iniciar sesión con contraseña
    password: { type: String, default: "" },
    rol: { type: String, enum: ROLES, default: "user" },
    // Cuentas públicas de demostración: no pueden eliminar datos
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const UserModel = mongoose.model<IUserDocument>("User", userSchema);
