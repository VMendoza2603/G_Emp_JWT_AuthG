import { Request, Response, NextFunction } from "express";
import { EmployeeRepository } from "../../infrastructure/repositories/employee.repository";
import { BadRequestError, NotFoundError, ConflictError } from "../../interfaces/errors";

const repo = new EmployeeRepository();

export class EmployeeController {
  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { nombre, email, cargo, departamento, salario, fechaIngreso, telefono, estado } = req.body;

      if (!nombre || !email || !cargo || !departamento || salario == null || !fechaIngreso) {
        throw new BadRequestError("Todos los campos obligatorios deben ser completados");
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new BadRequestError("El email no tiene un formato válido");
      }

      const existing = await EmployeeModel.findOne({ email });
      if (existing) {
        throw new ConflictError("Ya existe un empleado con ese email");
      }

      const employee = await repo.create({ nombre, email, cargo, departamento, salario, fechaIngreso, telefono, estado });
      res.status(201).json(employee);
    } catch (error) {
      next(error);
    }
  };

  list = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const employees = await repo.findAll();
      res.status(200).json(employees);
    } catch (error) {
      next(error);
    }
  };

  getOne = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const employee = await repo.findById(req.params.id);
      if (!employee) throw new NotFoundError("Empleado no encontrado");
      res.status(200).json(employee);
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email } = req.body;
      if (email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          throw new BadRequestError("El email no tiene un formato válido");
        }
      }

      const employee = await repo.update(req.params.id, req.body);
      if (!employee) throw new NotFoundError("Empleado no encontrado");
      res.status(200).json(employee);
    } catch (error) {
      next(error);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const employee = await repo.delete(req.params.id);
      if (!employee) throw new NotFoundError("Empleado no encontrado");
      res.status(200).json({ message: "Empleado eliminado exitosamente" });
    } catch (error) {
      next(error);
    }
  };
}

import { EmployeeModel } from "../../infrastructure/database/models/employee.model";
