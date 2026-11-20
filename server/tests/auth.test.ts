import { afterAll, beforeAll, beforeEach, describe, expect, test } from "vitest";
import jwt from "jsonwebtoken";
import { api, auth, loginAs, seedDatabase, startDB, stopDB, UserModel } from "./helpers";

beforeAll(startDB);
afterAll(stopDB);
beforeEach(() => seedDatabase());

const valid = { nombre: "Ana Pérez", email: "ana@test.com", password: "Segura123" };

describe("Registro", () => {
  test("crea un usuario de solo lectura y no devuelve la contraseña", async () => {
    const res = await api().post("/api/auth/register").send(valid);
    expect(res.status).toBe(201);
    expect(res.body.user.rol).toBe("user");
    expect(res.body.token).toBeTypeOf("string");
    expect(JSON.stringify(res.body)).not.toContain("Segura123");
  });

  test("ignora el intento de registrarse como admin (asignación masiva)", async () => {
    await api().post("/api/auth/register").send({ ...valid, rol: "admin", isDemo: false });
    const user = await UserModel.findOne({ email: valid.email });
    expect(user?.rol).toBe("user");
  });

  test("normaliza el email y guarda la contraseña con bcrypt coste 12", async () => {
    await api().post("/api/auth/register").send({ ...valid, email: "  ANA@Test.com " });
    const user = await UserModel.findOne({ email: "ana@test.com" });
    expect(user?.password).toMatch(/^\$2[aby]\$12\$/);
  });

  test.each([
    ["corta", "Ab1"],
    ["sin números", "SoloLetras"],
    ["sin letras", "12345678"],
  ])("rechaza contraseña %s", async (_, password) => {
    const res = await api().post("/api/auth/register").send({ ...valid, password });
    expect(res.status).toBe(400);
  });

  test("rechaza email duplicado con 409", async () => {
    await api().post("/api/auth/register").send(valid);
    const res = await api().post("/api/auth/register").send(valid);
    expect(res.status).toBe(409);
  });
});

describe("Login", () => {
  test("inicia sesión con la cuenta demo", async () => {
    const res = await api().post("/api/auth/login").send({ email: "admin@demo.com", password: "Demo1234" });
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ rol: "admin", isDemo: true });
  });

  test("mismo error para email inexistente y contraseña incorrecta", async () => {
    const a = await api().post("/api/auth/login").send({ email: "nadie@test.com", password: "Segura123" });
    const b = await api().post("/api/auth/login").send({ email: "admin@demo.com", password: "Mala12345" });
    expect([a.status, b.status]).toEqual([401, 401]);
    expect(a.body.error.message).toBe(b.body.error.message);
  });

  test("bloquea inyección NoSQL en el login", async () => {
    const res = await api().post("/api/auth/login").send({ email: { $ne: null }, password: { $ne: null } });
    expect(res.status).toBe(400);
    expect(res.body.token).toBeUndefined();
  });

  test("una cuenta de Google (sin contraseña) no puede entrar con contraseña vacía", async () => {
    await UserModel.create({ nombre: "Google", email: "g@test.com", password: "", googleId: "123" });
    const res = await api().post("/api/auth/login").send({ email: "g@test.com", password: "x" });
    expect(res.status).toBe(401);
  });
});

describe("Tokens y perfil", () => {
  test("devuelve el perfil sin contraseña", async () => {
    const token = await loginAs("consulta@demo.com");
    const res = await api().get("/api/auth/profile").set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.email).toBe("consulta@demo.com");
    expect(res.body.password).toBeUndefined();
  });

  test("rechaza tokens con alg none o firmados con otro secreto", async () => {
    const user = await UserModel.findOne({ email: "admin@demo.com" });
    const forged = jwt.sign({ id: String(user!._id), email: user!.email, rol: "admin" }, "otro-secreto");
    const none = jwt.sign({ id: String(user!._id) }, "", { algorithm: "none" });
    const r1 = await api().get("/api/auth/profile").set(auth(forged));
    const r2 = await api().get("/api/auth/profile").set(auth(none));
    expect([r1.status, r2.status]).toEqual([401, 401]);
  });

  test("un token de un usuario eliminado deja de funcionar", async () => {
    await api().post("/api/auth/register").send(valid);
    const token = await loginAs(valid.email, valid.password);
    await UserModel.deleteOne({ email: valid.email });
    const res = await api().get("/api/auth/profile").set(auth(token));
    expect(res.status).toBe(401);
  });

  test("la cuenta demo no puede cambiar su contraseña", async () => {
    const token = await loginAs("admin@demo.com");
    const res = await api()
      .post("/api/auth/change-password")
      .set(auth(token))
      .send({ currentPassword: "Demo1234", newPassword: "Nueva1234" });
    expect(res.status).toBe(403);
  });

  test("cambia la contraseña de una cuenta normal", async () => {
    await api().post("/api/auth/register").send(valid);
    const token = await loginAs(valid.email, valid.password);
    const res = await api()
      .post("/api/auth/change-password")
      .set(auth(token))
      .send({ currentPassword: valid.password, newPassword: "Nueva1234" });
    expect(res.status).toBe(200);
    expect(await loginAs(valid.email, "Nueva1234")).toBeTypeOf("string");
  });
});

// Al final: deja bloqueado el login de esta IP durante el resto del archivo
describe("Fuerza bruta", () => {
  test("limita los intentos fallidos de login", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 6; i += 1) {
      const res = await api().post("/api/auth/login").send({ email: "admin@demo.com", password: "Mala12345" });
      statuses.push(res.status);
    }
    expect(statuses).toContain(429);
  });
});
