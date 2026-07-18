import { EmployeeModel, IEmployeeDocument } from "../database/models/employee.model";

export interface EmployeeData {
  nombre: string;
  email: string;
  cargo: string;
  departamento: string;
  salario: number;
  fechaIngreso: Date;
  telefono?: string;
  estado?: string;
}

export class EmployeeRepository {
  async create(data: EmployeeData): Promise<IEmployeeDocument> {
    return EmployeeModel.create(data);
  }

  async findAll(): Promise<IEmployeeDocument[]> {
    return EmployeeModel.find().sort({ createdAt: -1 });
  }

  async findById(id: string): Promise<IEmployeeDocument | null> {
    return EmployeeModel.findById(id);
  }

  async update(id: string, data: Partial<EmployeeData>): Promise<IEmployeeDocument | null> {
    return EmployeeModel.findByIdAndUpdate(id, data, { new: true });
  }

  async delete(id: string): Promise<IEmployeeDocument | null> {
    return EmployeeModel.findByIdAndDelete(id);
  }
}
