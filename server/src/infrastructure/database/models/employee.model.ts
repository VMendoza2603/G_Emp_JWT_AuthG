import mongoose, { Schema, Document } from "mongoose";

export const ESTADOS = ["activo", "inactivo", "vacaciones"] as const;
export type Estado = (typeof ESTADOS)[number];

export interface IEmployeeDocument extends Document {
  nombre: string;
  email: string;
  cargo: string;
  departamento: string;
  salario: number;
  fechaIngreso: Date;
  telefono: string;
  estado: Estado;
  createdAt: Date;
  updatedAt: Date;
}

const employeeSchema = new Schema<IEmployeeDocument>(
  {
    nombre: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    cargo: { type: String, required: true, trim: true, maxlength: 80 },
    departamento: { type: String, required: true, trim: true, maxlength: 80 },
    salario: { type: Number, required: true, min: 0, max: 1_000_000 },
    fechaIngreso: { type: Date, required: true },
    telefono: { type: String, default: "", trim: true, maxlength: 20 },
    estado: { type: String, enum: ESTADOS, default: "activo" },
  },
  { timestamps: true }
);

employeeSchema.index({ departamento: 1, estado: 1 });
employeeSchema.index({ createdAt: -1 });

export const EmployeeModel = mongoose.model<IEmployeeDocument>("Employee", employeeSchema);
