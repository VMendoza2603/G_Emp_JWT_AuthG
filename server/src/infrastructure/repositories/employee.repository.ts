import mongoose from "mongoose";
import { EmployeeModel, IEmployeeDocument } from "../database/models/employee.model";
import type { CreateEmployeeInput, EmployeeQuery } from "../../presentation/validation/schemas";

// Escapa caracteres especiales para que la búsqueda sea literal (sin inyección de regex ni ReDoS)
const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export interface EmployeePage {
  items: IEmployeeDocument[];
  total: number;
  page: number;
  totalPages: number;
}

export interface EmployeeStats {
  total: number;
  porEstado: Record<string, number>;
  porDepartamento: { departamento: string; total: number; salarioPromedio: number }[];
  nominaMensual: number;
  salarioPromedio: number;
}

export class EmployeeRepository {
  async create(data: CreateEmployeeInput): Promise<IEmployeeDocument> {
    return EmployeeModel.create(data);
  }

  async findPage(query: EmployeeQuery): Promise<EmployeePage> {
    const filter: Record<string, unknown> = {};
    if (query.search) {
      const pattern = new RegExp(escapeRegex(query.search), "i");
      filter.$or = [{ nombre: pattern }, { email: pattern }, { cargo: pattern }];
    }
    if (query.departamento) filter.departamento = query.departamento;
    if (query.estado) filter.estado = query.estado;

    const sortField = query.sort.replace("-", "");
    const sortDir = query.sort.startsWith("-") ? -1 : 1;

    const [items, total] = await Promise.all([
      EmployeeModel.find(filter)
        .sort({ [sortField]: sortDir, _id: 1 })
        .skip((query.page - 1) * query.limit)
        .limit(query.limit),
      EmployeeModel.countDocuments(filter),
    ]);

    return { items, total, page: query.page, totalPages: Math.max(1, Math.ceil(total / query.limit)) };
  }

  async findById(id: string): Promise<IEmployeeDocument | null> {
    return EmployeeModel.findById(id);
  }

  async existsByEmail(email: string, excludeId?: string): Promise<boolean> {
    const filter: Record<string, unknown> = { email };
    if (excludeId) filter._id = mongoose.trusted({ $ne: excludeId });
    return Boolean(await EmployeeModel.exists(filter));
  }

  async update(id: string, data: Partial<CreateEmployeeInput>): Promise<IEmployeeDocument | null> {
    return EmployeeModel.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  async delete(id: string): Promise<IEmployeeDocument | null> {
    return EmployeeModel.findByIdAndDelete(id);
  }

  async departments(): Promise<string[]> {
    const values = await EmployeeModel.distinct("departamento");
    return values.sort((a, b) => a.localeCompare(b, "es"));
  }

  async stats(): Promise<EmployeeStats> {
    const [estados, departamentos, totales] = await Promise.all([
      EmployeeModel.aggregate([{ $group: { _id: "$estado", total: { $sum: 1 } } }]),
      EmployeeModel.aggregate([
        { $group: { _id: "$departamento", total: { $sum: 1 }, salarioPromedio: { $avg: "$salario" } } },
        { $sort: { total: -1, _id: 1 } },
      ]),
      EmployeeModel.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            salarioPromedio: { $avg: "$salario" },
            nominaMensual: { $sum: { $cond: [{ $ne: ["$estado", "inactivo"] }, "$salario", 0] } },
          },
        },
      ]),
    ]);

    const resumen = totales[0] ?? { total: 0, salarioPromedio: 0, nominaMensual: 0 };
    return {
      total: resumen.total,
      porEstado: Object.fromEntries(estados.map((e) => [e._id, e.total])),
      porDepartamento: departamentos.map((d) => ({
        departamento: d._id,
        total: d.total,
        salarioPromedio: Math.round(d.salarioPromedio),
      })),
      nominaMensual: resumen.nominaMensual,
      salarioPromedio: Math.round(resumen.salarioPromedio || 0),
    };
  }
}
