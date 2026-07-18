import mongoose, { Schema, Document } from "mongoose";

export interface IEmployeeDocument extends Document {
  nombre: string;
  email: string;
  cargo: string;
  departamento: string;
  salario: number;
  fechaIngreso: Date;
  telefono: string;
  estado: string;
  createdAt: Date;
  updatedAt: Date;
}

const employeeSchema = new Schema<IEmployeeDocument>(
  {
    nombre: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true },
    cargo: { type: String, required: true, trim: true },
    departamento: { type: String, required: true, trim: true },
    salario: { type: Number, required: true, min: 0 },
    fechaIngreso: { type: Date, required: true },
    telefono: { type: String, default: "", trim: true },
    estado: { type: String, enum: ["activo", "inactivo", "vacaciones"], default: "activo" },
  },
  { timestamps: true }
);

export const EmployeeModel = mongoose.model<IEmployeeDocument>("Employee", employeeSchema);
