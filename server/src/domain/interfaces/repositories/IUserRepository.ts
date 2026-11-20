import { UserEntity } from "../../entities/user.entity";

export type NewUser = Pick<UserEntity, "nombre" | "email" | "password" | "rol">;
export type UserUpdate = Partial<Pick<UserEntity, "nombre" | "rol">>;

export interface IUserRepository {
  create(data: NewUser): Promise<UserEntity>;
  findAll(): Promise<UserEntity[]>;
  findByEmail(email: string): Promise<UserEntity | null>;
  findById(id: string): Promise<UserEntity | null>;
  updatePassword(id: string, newPassword: string): Promise<UserEntity | null>;
  update(id: string, data: UserUpdate): Promise<UserEntity | null>;
  delete(id: string): Promise<UserEntity | null>;
}
