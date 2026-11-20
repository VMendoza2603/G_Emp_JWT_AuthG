import { UserModel } from "./models/user.model";
import { EmployeeModel } from "./models/employee.model";
import { hashPassword } from "../auth/bcrypt.utils";

// Cuentas públicas de demostración (se muestran en el login). No pueden eliminar datos.
export const DEMO_ACCOUNTS = {
  admin: { nombre: "Admin Demo", email: "admin@demo.com", password: "Demo1234", rol: "admin" as const },
  user: { nombre: "Consulta Demo", email: "consulta@demo.com", password: "Demo1234", rol: "user" as const },
};

const empleados = [
  ["María Fernanda Torres", "Gerente General", "Dirección", 3800, "2019-02-11", "activo"],
  ["Carlos Andrade", "Desarrollador Senior", "Tecnología", 2400, "2020-06-01", "activo"],
  ["Daniela Vera", "Desarrolladora Frontend", "Tecnología", 1650, "2022-03-14", "activo"],
  ["Jorge Macías", "Desarrollador Backend", "Tecnología", 1750, "2021-09-20", "vacaciones"],
  ["Lucía Zambrano", "Analista QA", "Tecnología", 1300, "2023-01-09", "activo"],
  ["Andrés Moreira", "DevOps", "Tecnología", 2100, "2021-04-05", "activo"],
  ["Gabriela Cedeño", "Jefa de Talento Humano", "Talento Humano", 2200, "2018-08-27", "activo"],
  ["Pedro Villacís", "Analista de Nómina", "Talento Humano", 1150, "2022-11-02", "activo"],
  ["Valeria Ponce", "Contadora", "Finanzas", 1900, "2019-10-15", "activo"],
  ["Diego Salazar", "Asistente Contable", "Finanzas", 850, "2024-02-19", "activo"],
  ["Sofía Mendoza", "Ejecutiva Comercial", "Ventas", 1100, "2023-05-22", "activo"],
  ["Ricardo Alvarado", "Jefe de Ventas", "Ventas", 2300, "2020-01-13", "vacaciones"],
  ["Paola Intriago", "Diseñadora UX/UI", "Marketing", 1500, "2022-07-04", "activo"],
  ["Fernando Quiroz", "Community Manager", "Marketing", 950, "2024-04-01", "inactivo"],
  ["Camila Loor", "Soporte Técnico", "Tecnología", 900, "2023-09-11", "activo"],
  ["Esteban Guerrero", "Asistente Administrativo", "Dirección", 700, "2021-12-06", "inactivo"],
] as const;

const slug = (nombre: string) =>
  nombre
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .split(" ")
    .slice(0, 2)
    .join(".");

// Restaura la base con datos de ejemplo. Lo usan `npm run seed` y el cron diario de Vercel.
export async function seedDatabase() {
  await Promise.all([UserModel.deleteMany({}), EmployeeModel.deleteMany({})]);

  const users = [
    { ...DEMO_ACCOUNTS.admin, isDemo: true },
    { ...DEMO_ACCOUNTS.user, isDemo: true },
  ];
  // Administrador real opcional, con credenciales privadas desde variables de entorno
  if (process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD) {
    users.push({
      nombre: "Administrador",
      email: process.env.SEED_ADMIN_EMAIL,
      password: process.env.SEED_ADMIN_PASSWORD,
      rol: "admin",
      isDemo: false,
    } as (typeof users)[number]);
  }

  await UserModel.insertMany(
    await Promise.all(users.map(async (u) => ({ ...u, password: await hashPassword(u.password) })))
  );

  await EmployeeModel.insertMany(
    empleados.map(([nombre, cargo, departamento, salario, fechaIngreso, estado], i) => ({
      nombre,
      email: `${slug(nombre)}@empresa.com`,
      cargo,
      departamento,
      salario,
      fechaIngreso: new Date(fechaIngreso),
      telefono: `+593 9${String(80000000 + i * 1234567).slice(0, 8)}`,
      estado,
    }))
  );

  return { users: users.length, employees: empleados.length };
}
