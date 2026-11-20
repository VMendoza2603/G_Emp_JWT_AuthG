import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { api, seedDatabase, startDB, stopDB } from "./helpers";

beforeAll(async () => {
  await startDB();
  await seedDatabase();
});
afterAll(stopDB);

describe("Plataforma", () => {
  test("health check con estado de la base", async () => {
    const res = await api().get("/api/health");
    expect(res.body).toMatchObject({ status: "ok", database: "connected" });
  });

  test("cabeceras de seguridad y sin X-Powered-By", async () => {
    const res = await api().get("/api/health");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["strict-transport-security"]).toBeDefined();
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });

  test("CORS solo autoriza el frontend configurado", async () => {
    const evil = await api().get("/api/health").set("Origin", "https://malicioso.com");
    const ok = await api().get("/api/health").set("Origin", "http://localhost:5173");
    expect(evil.headers["access-control-allow-origin"]).toBeUndefined();
    expect(ok.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
  });

  test("404 en JSON, JSON mal formado y cuerpos gigantes", async () => {
    const notFound = await api().get("/api/no-existe");
    const badJson = await api().post("/api/auth/login").set("Content-Type", "application/json").send("{");
    const huge = await api().post("/api/auth/login").send({ email: "a@a.com", password: "x".repeat(200 * 1024) });
    expect([notFound.status, badJson.status, huge.status]).toEqual([404, 400, 413]);
  });

  test("Google OAuth responde 503 cuando no está configurado", async () => {
    const res = await api().get("/api/auth/google");
    expect(res.status).toBe(503);
  });

  test("el cron exige el secreto y restaura la demo", async () => {
    const denied = await api().get("/api/cron/reset-demo").set("Authorization", "Bearer otro");
    const ok = await api().get("/api/cron/reset-demo").set("Authorization", "Bearer secreto-cron-pruebas");
    expect(denied.status).toBe(401);
    expect(ok.status).toBe(200);
    expect(ok.body.employees).toBe(16);
  });
});
