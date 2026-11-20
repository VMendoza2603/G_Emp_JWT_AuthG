import type { UserEntityPublic } from "../../../domain/entities/user.entity";

export interface RegisterDto {
  nombre: string;
  email: string;
  password: string;
}

export interface AuthResponseDto {
  message: string;
  user: Pick<UserEntityPublic, "id" | "nombre" | "email" | "rol" | "isDemo">;
  token: string;
}

export type RegisterResponseDto = AuthResponseDto;
