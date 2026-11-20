import { afterAll, beforeAll, beforeEach, describe, expect, test } from "vitest";
import { api, auth, createRealAdmin, EmployeeModel, loginAs, seedDatabase, startDB, stopDB } from "./helpers";

beforeAll(startDB);
afterAll(stopDB);

let viewer: string;
let demoAdmin: string;
let admin: string;

beforeEach(async () => {
  await seedDatabase();
  viewer = await loginAs("consulta@demo.com");
  demoAdmin = await loginAs("admin@demo.com");
  admin = await createRealAdmin();
});

const nuevo = () => ({
  nombre: "Rosa Chávez",
  email: "rosa.chavez@empresa.com",
  cargo: "Analista de Datos",
  departamento: "Tecnología",
  salario: 1800,
  fechaIngreso: "2024-06-01",
  telefono: "+593 987654321",
});

describe("Consulta", () => {
  test("lista paginada y ordenada", async () => {
    const res = await api().get("/api/employees?limit=5&sort=-salario").set(auth(admin));
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(5);
    expect(res.body.total).toBe(16);
    const salarios = res.body.items.map((e: { salario: number }) => e.salario);
    expect(salarios).toEqual([...salarios].sort((a, b) => b - a));
  });

  test("filtra por departamento y estado", async () => {
    const res = await api().get("/api/employees?departamento=Tecnología&estado=activo").set(auth(admin));
    expect(res.body.items.every((e: { departamento: string; estado: string }) =>
      e.departamento === "Tecnología" && e.estado === "activo")).toBe(true);
  });

  test("la búsqueda es literal (sin inyección de regex)", async () => {
    const literal = await api().get("/api/employees?search=.*").set(auth(admin));
    const real = await api().get("/api/employees?search=andrade").set(auth(admin));
    expect(literal.body.total).toBe(0);
    expect(real.body.total).toBe(1);
  });

  test("rechaza límites abusivos y estados inventados", async () => {
    const big = await api().get("/api/employees?limit=100000").set(auth(admin));
    const estado = await api().get("/api/employees?estado=despedido").set(auth(admin));
    expect([big.status, estado.status]).toEqual([400, 400]);
  });

  test("ignora operadores en los filtros de la URL", async () => {
    const res = await api().get("/api/employees?departamento[$ne]=x").set(auth(admin));
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(16);
  });

  test("el usuario de consulta NO ve salarios (minimización de datos)", async () => {
    const list = await api().get("/api/employees").set(auth(viewer));
    const one = await api().get(`/api/employees/${list.body.items[0]._id}`).set(auth(viewer));
    const stats = await api().get("/api/employees/stats").set(auth(viewer));
    expect(list.body.items.some((e: object) => "salario" in e)).toBe(false);
    expect(one.body.salario).toBeUndefined();
    expect(stats.body.nominaMensual).toBeUndefined();
  });

  test("las estadísticas del admin cuadran con los datos", async () => {
    const res = await api().get("/api/employees/stats").set(auth(admin));
    const activos = (await EmployeeModel.find()).filter((e) => e.estado !== "inactivo");
    expect(res.body.total).toBe(16);
    expect(res.body.nominaMensual).toBe(activos.reduce((s, e) => s + e.salario, 0));
    expect(res.body.porEstado).toMatchObject({ activo: 12, vacaciones: 2, inactivo: 2 });
  });

  test("lista los departamentos sin repetir", async () => {
    const res = await api().get("/api/employees/departments").set(auth(viewer));
    expect(res.body).toContain("Tecnología");
    expect(new Set(res.body).size).toBe(res.body.length);
  });
});

describe("Escritura", () => {
  test("el usuario de consulta no puede crear, editar ni borrar", async () => {
    const emp = await EmployeeModel.findOne();
    const create = await api().post("/api/employees").set(auth(viewer)).send(nuevo());
    const update = await api().put(`/api/employees/${emp!._id}`).set(auth(viewer)).send({ salario: 99999 });
    const remove = await api().delete(`/api/employees/${emp!._id}`).set(auth(viewer));
    expect([create.status, update.status, remove.status]).toEqual([403, 403, 403]);
  });

  test("el admin crea, edita y elimina", async () => {
    const created = await api().post("/api/employees").set(auth(admin)).send(nuevo());
    expect(created.status).toBe(201);
    const updated = await api().put(`/api/employees/${created.body._id}`).set(auth(admin)).send({ estado: "vacaciones" });
    expect(updated.body.estado).toBe("vacaciones");
    const removed = await api().delete(`/api/employees/${created.body._id}`).set(auth(admin));
    expect(removed.status).toBe(200);
  });

  test("el admin demo puede crear pero no eliminar", async () => {
    const created = await api().post("/api/employees").set(auth(demoAdmin)).send(nuevo());
    expect(created.status).toBe(201);
    const removed = await api().delete(`/api/employees/${created.body._id}`).set(auth(demoAdmin));
    expect(removed.status).toBe(403);
  });

  test.each([
    ["salario negativo", { salario: -1 }],
    ["email inválido", { email: "no-es-email" }],
    ["fecha inválida", { fechaIngreso: "ayer" }],
    ["estado inexistente", { estado: "despedido" }],
    ["teléfono con letras", { telefono: "llámame" }],
    ["nombre vacío", { nombre: " " }],
  ])("rechaza %s", async (_, override) => {
    const res = await api().post("/api/employees").set(auth(admin)).send({ ...nuevo(), ...override });
    expect(res.status).toBe(400);
  });

  test("la edición también valida (antes aceptaba salarios negativos)", async () => {
    const emp = await EmployeeModel.findOne();
    const res = await api().put(`/api/employees/${emp!._id}`).set(auth(admin)).send({ salario: -500 });
    expect(res.status).toBe(400);
  });

  test("descarta campos no permitidos", async () => {
    const res = await api()
      .post("/api/employees")
      .set(auth(admin))
      .send({ ...nuevo(), _id: "507f1f77bcf86cd799439011", createdAt: "2000-01-01" });
    expect(res.status).toBe(201);
    expect(res.body._id).not.toBe("507f1f77bcf86cd799439011");
  });

  test("no permite emails duplicados al crear ni al editar", async () => {
    const existing = await EmployeeModel.findOne();
    const dupCreate = await api().post("/api/employees").set(auth(admin)).send({ ...nuevo(), email: existing!.email });
    const other = (await EmployeeModel.find()).find((e) => String(e._id) !== String(existing!._id));
    const dupUpdate = await api().put(`/api/employees/${other!._id}`).set(auth(admin)).send({ email: existing!.email });
    expect([dupCreate.status, dupUpdate.status]).toEqual([409, 409]);
  });

  test("404 para empleados inexistentes y 400 para IDs mal formados", async () => {
    const missing = await api().put("/api/employees/507f1f77bcf86cd799439011").set(auth(admin)).send({ cargo: "X Y" });
    const bad = await api().delete("/api/employees/abc").set(auth(admin));
    expect([missing.status, bad.status]).toEqual([404, 400]);
  });
});
