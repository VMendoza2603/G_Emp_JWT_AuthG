import { UserEntity } from "../../domain/entities/user.entity";
import { IUserRepository } from "../../domain/interfaces/repositories/IUserRepository";
import { UserModel } from "../database/models/user.model";

export class MongooseUserRepository implements IUserRepository {
  async create(
    data: Pick<UserEntity, "nombre" | "email" | "password" | "rol">
  ): Promise<UserEntity> {
    const user = await UserModel.create(data);
    return this.toEntity(user);
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const user = await UserModel.findOne({ email });
    return user ? this.toEntity(user) : null;
  }

  async findById(id: string): Promise<UserEntity | null> {
    const user = await UserModel.findById(id);
    return user ? this.toEntity(user) : null;
  }

  async findAll(): Promise<UserEntity[]> {
    const users = await UserModel.find();
    return users.map((u) => this.toEntity(u));
  }

  async updatePassword(id: string, newPassword: string): Promise<UserEntity> {
    const user = await UserModel.findByIdAndUpdate(
      id,
      { password: newPassword },
      { new: true }
    );
    if (!user) throw new Error("Usuario no encontrado");
    return this.toEntity(user);
  }

  async update(
    id: string,
    data: Partial<Pick<UserEntity, "nombre" | "email" | "rol">>
  ): Promise<UserEntity> {
    const user = await UserModel.findByIdAndUpdate(id, data, { new: true });
    if (!user) throw new Error("Usuario no encontrado");
    return this.toEntity(user);
  }

  async delete(id: string): Promise<UserEntity> {
    const user = await UserModel.findByIdAndDelete(id);
    if (!user) throw new Error("Usuario no encontrado");
    return this.toEntity(user);
  }

  private toEntity(doc: any): UserEntity {
    return {
      id: doc._id.toString(),
      googleId: doc.googleId,
      nombre: doc.nombre,
      email: doc.email,
      password: doc.password,
      rol: doc.rol,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  }
}
