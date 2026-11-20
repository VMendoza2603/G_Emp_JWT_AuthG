import { z } from "zod";
import { ESTADOS } from "../../infrastructure/database/models/employee.model";
import { ROLES } from "../../infrastructure/database/models/user.model";

// zod descarta las claves no declaradas: cada esquema funciona como lista blanca de campos

const email = z.string().trim().toLowerCase().pipe(z.email("Email inválido").max(254));
const objectId = z.string().regex(/^[a-f\d]{24}$/i, "ID inválido");

// Política de contraseñas (ISO 27001 A.5.17)
const password = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres")
  .max(128, "La contraseña no puede superar 128 caracteres")
  .regex(/[A-Za-z]/, "La contraseña debe incluir al menos una letra")
  .regex(/\d/, "La contraseña debe incluir al menos un número");

export const idParam = z.object({ id: objectId });

export const registerSchema = z.object({
  nombre: z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres").max(100),
  email,
  password,
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "La contraseña es obligatoria").max(128),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "La contraseña actual es obligatoria").max(128),
    newPassword: password,
  })
  .refine((d) => d.currentPassword !== d.newPassword, {
    message: "La nueva contraseña debe ser diferente a la actual",
    path: ["newPassword"],
  });

export const updateUserSchema = z
  .object({
    nombre: z.string().trim().min(3).max(100).optional(),
    rol: z.enum(ROLES, { message: "Rol inválido" }).optional(),
  })
  .refine((d) => Object.keys(d).length > 0, { message: "No hay campos para actualizar" });

const text = (label: string, max: number) =>
  z.string().trim().min(2, `${label} debe tener al menos 2 caracteres`).max(max, `${label} es demasiado largo`);

const employeeFields = {
  nombre: text("El nombre", 100),
  email,
  cargo: text("El cargo", 80),
  departamento: text("El departamento", 80),
  salario: z.coerce.number().min(0, "El salario no puede ser negativo").max(1_000_000, "Salario fuera de rango"),
  fechaIngreso: z.coerce
    .date({ message: "Fecha de ingreso inválida" })
    .refine((d) => d.getTime() <= Date.now() + 365 * 86400000, "La fecha de ingreso es demasiado lejana"),
  telefono: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s()-]{5,19}$/, "Teléfono inválido")
    .or(z.literal(""))
    .optional(),
  estado: z.enum(ESTADOS, { message: "Estado inválido" }).optional(),
};

export const createEmployeeSchema = z.object(employeeFields);
export const updateEmployeeSchema = z
  .object(employeeFields)
  .partial()
  .refine((d) => Object.keys(d).length > 0, { message: "No hay campos para actualizar" });

export const employeeQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  departamento: z.string().trim().max(80).optional(),
  estado: z.enum(ESTADOS).optional(),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(["nombre", "-nombre", "salario", "-salario", "fechaIngreso", "-fechaIngreso"]).default("nombre"),
});

export type EmployeeQuery = z.infer<typeof employeeQuerySchema>;
export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
