import type { UserEntityPublic } from "../../../domain/entities/user.entity";
import type { UserUpdate } from "../../../domain/interfaces/repositories/IUserRepository";

export type UserResponseDto = UserEntityPublic;
export type UpdateUserDto = UserUpdate;
