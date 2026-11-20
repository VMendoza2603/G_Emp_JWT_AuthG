import { UserEntity } from "../../domain/entities/user.entity";
import { IUserRepository, NewUser, UserUpdate } from "../../domain/interfaces/repositories/IUserRepository";
import { UserModel, IUserDocument } from "../database/models/user.model";

export class MongooseUserRepository implements IUserRepository {
  async create(data: NewUser): Promise<UserEntity> {
    const user = await UserModel.create(data);
    return this.toEntity(user);
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const user = await UserModel.findOne({ email: email.toLowerCase() });
    return user ? this.toEntity(user) : null;
  }

  async findById(id: string): Promise<UserEntity | null> {
    const user = await UserModel.findById(id);
    return user ? this.toEntity(user) : null;
  }

  async findAll(): Promise<UserEntity[]> {
    const users = await UserModel.find().sort({ createdAt: -1 });
    return users.map((u) => this.toEntity(u));
  }

  async updatePassword(id: string, newPassword: string): Promise<UserEntity | null> {
    const user = await UserModel.findByIdAndUpdate(id, { password: newPassword }, { new: true });
    return user ? this.toEntity(user) : null;
  }

  async update(id: string, data: UserUpdate): Promise<UserEntity | null> {
    const user = await UserModel.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    return user ? this.toEntity(user) : null;
  }

  async delete(id: string): Promise<UserEntity | null> {
    const user = await UserModel.findByIdAndDelete(id);
    return user ? this.toEntity(user) : null;
  }

  private toEntity(doc: IUserDocument): UserEntity {
    return {
      id: String(doc._id),
      googleId: doc.googleId,
      nombre: doc.nombre,
      email: doc.email,
      password: doc.password,
      rol: doc.rol,
      isDemo: Boolean(doc.isDemo),
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  }
}
