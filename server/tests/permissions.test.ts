import { afterAll, beforeAll, beforeEach, describe, expect, test } from "vitest";
import { api, auth, createRealAdmin, loginAs, seedDatabase, startDB, stopDB, UserModel } from "./helpers";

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

describe("Gestión de usuarios (antes cualquier usuario podía modificar a otros)", () => {
  test("un usuario de consulta no puede listar, editar ni borrar usuarios", async () => {
    const target = await UserModel.findOne({ email: "admin@demo.com" });
    const list = await api().get("/api/users").set(auth(viewer));
    const promote = await api().put(`/api/users/${target!._id}`).set(auth(viewer)).send({ rol: "user" });
    const remove = await api().delete(`/api/users/${target!._id}`).set(auth(viewer));
    expect([list.status, promote.status, remove.status]).toEqual([403, 403, 403]);
  });

  test("un usuario no puede autopromoverse a admin", async () => {
    const me = await UserModel.findOne({ email: "consulta@demo.com" });
    const res = await api().put(`/api/users/${me!._id}`).set(auth(viewer)).send({ rol: "admin" });
    expect(res.status).toBe(403);
    expect((await UserModel.findById(me!._id))?.rol).toBe("user");
  });

  test("el admin promueve a un usuario y el cambio aplica de inmediato", async () => {
    const target = await UserModel.findOne({ email: "consulta@demo.com" });
    const res = await api().put(`/api/users/${target!._id}`).set(auth(admin)).send({ rol: "admin" });
    expect(res.status).toBe(200);
    const users = await api().get("/api/users").set(auth(viewer));
    expect(users.status).toBe(200);
  });

  test("el admin no puede quitarse su propio rol ni eliminarse", async () => {
    const me = await UserModel.findOne({ email: "root@test.com" });
    const demote = await api().put(`/api/users/${me!._id}`).set(auth(admin)).send({ rol: "user" });
    const remove = await api().delete(`/api/users/${me!._id}`).set(auth(admin));
    expect([demote.status, remove.status]).toEqual([400, 400]);
  });

  test("el admin demo no puede eliminar ni cambiar roles", async () => {
    const target = await UserModel.findOne({ email: "consulta@demo.com" });
    const remove = await api().delete(`/api/users/${target!._id}`).set(auth(demoAdmin));
    const promote = await api().put(`/api/users/${target!._id}`).set(auth(demoAdmin)).send({ rol: "admin" });
    expect([remove.status, promote.status]).toEqual([403, 403]);
  });

  test("rechaza roles inexistentes y campos no permitidos", async () => {
    const target = await UserModel.findOne({ email: "consulta@demo.com" });
    const res = await api().put(`/api/users/${target!._id}`).set(auth(admin)).send({ rol: "superadmin" });
    expect(res.status).toBe(400);
    const sneaky = await api()
      .put(`/api/users/${target!._id}`)
      .set(auth(admin))
      .send({ nombre: "Nuevo Nombre", password: "hackeada", isDemo: false });
    expect(sneaky.status).toBe(200);
    const after = await UserModel.findById(target!._id);
    expect(after?.isDemo).toBe(true);
    expect(after?.password).not.toBe("hackeada");
  });

  test("el listado de usuarios nunca incluye contraseñas", async () => {
    const res = await api().get("/api/users").set(auth(admin));
    expect(JSON.stringify(res.body)).not.toMatch(/password|googleId/);
  });

  test("IDs mal formados responden 400 y no 500", async () => {
    const res = await api().get("/api/users/123").set(auth(admin));
    expect(res.status).toBe(400);
  });
});
