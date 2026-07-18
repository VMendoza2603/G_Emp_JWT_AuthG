import { UserEntity } from "../../entities/user.entity";

export interface IUserRepository {
  create(data: Pick<UserEntity, "nombre" | "email" | "password" | "rol">): Promise<UserEntity>;
  findAll(): Promise<UserEntity[]>;
  findByEmail(email: string): Promise<UserEntity | null>;
  findById(id: string): Promise<UserEntity | null>;
  updatePassword(id: string, newPassword: string): Promise<UserEntity>;
  update(id: string, data: Partial<Pick<UserEntity, "nombre" | "email" | "rol">>): Promise<UserEntity>;
  delete(id: string): Promise<UserEntity>;
}
