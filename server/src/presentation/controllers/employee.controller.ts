import { Response, NextFunction } from "express";
import { EmployeeRepository } from "../../infrastructure/repositories/employee.repository";
import type { IEmployeeDocument } from "../../infrastructure/database/models/employee.model";
import { ConflictError, NotFoundError } from "../../interfaces/errors";
import { AuthRequest } from "../../interfaces/types";
import type { EmployeeQuery } from "../validation/schemas";

const repo = new EmployeeRepository();

// Minimización de datos (ISO 27001 A.8.11): solo los administradores ven los salarios
function present(employee: IEmployeeDocument, req: AuthRequest) {
  const data = employee.toObject();
  if (req.user?.rol !== "admin") delete (data as Partial<typeof data>).salario;
  return data;
}

type Handler = (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>;
const handle = (fn: Handler): Handler => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (error) {
    next(error);
  }
};

export class EmployeeController {
  list = handle(async (req, res) => {
    const page = await repo.findPage(res.locals.query as EmployeeQuery);
    res.json({ ...page, items: page.items.map((e) => present(e, req)) });
  });

  stats = handle(async (req, res) => {
    const stats = await repo.stats();
    if (req.user?.rol !== "admin") {
      res.json({ total: stats.total, porEstado: stats.porEstado, porDepartamento: stats.porDepartamento.map(({ salarioPromedio: _s, ...d }) => d) });
      return;
    }
    res.json(stats);
  });

  departments = handle(async (_req, res) => {
    res.json(await repo.departments());
  });

  getOne = handle(async (req, res) => {
    const employee = await repo.findById(req.params.id);
    if (!employee) throw new NotFoundError("Empleado no encontrado");
    res.json(present(employee, req));
  });

  create = handle(async (req, res) => {
    if (await repo.existsByEmail(req.body.email)) {
      throw new ConflictError("Ya existe un empleado con ese email");
    }
    const employee = await repo.create(req.body);
    res.status(201).json(present(employee, req));
  });

  update = handle(async (req, res) => {
    if (req.body.email && (await repo.existsByEmail(req.body.email, req.params.id))) {
      throw new ConflictError("Ya existe un empleado con ese email");
    }
    const employee = await repo.update(req.params.id, req.body);
    if (!employee) throw new NotFoundError("Empleado no encontrado");
    res.json(present(employee, req));
  });

  remove = handle(async (req, res) => {
    const employee = await repo.delete(req.params.id);
    if (!employee) throw new NotFoundError("Empleado no encontrado");
    res.json({ message: "Empleado eliminado exitosamente" });
  });
}
