import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../src/app";
import { connectDatabase, disconnectDatabase } from "../src/infrastructure/database/mongoose";
import { seedDatabase } from "../src/infrastructure/database/seed-data";
import { UserModel } from "../src/infrastructure/database/models/user.model";
import { EmployeeModel } from "../src/infrastructure/database/models/employee.model";
import { hashPassword } from "../src/infrastructure/auth/bcrypt.utils";

let mongo: MongoMemoryServer;

export async function startDB() {
  mongo = await MongoMemoryServer.create();
  await connectDatabase(mongo.getUri());
}

export async function stopDB() {
  await disconnectDatabase();
  await mongo?.stop();
}

export const api = () => request(app);
export const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

export async function loginAs(email: string, password = "Demo1234"): Promise<string> {
  const res = await api().post("/api/auth/login").send({ email, password });
  return res.body.token;
}

// Admin real (no demo) creado directamente en la base
export async function createRealAdmin(): Promise<string> {
  await UserModel.create({
    nombre: "Admin Real",
    email: "root@test.com",
    password: await hashPassword("Segura123"),
    rol: "admin",
  });
  return loginAs("root@test.com", "Segura123");
}

export { seedDatabase, UserModel, EmployeeModel };
