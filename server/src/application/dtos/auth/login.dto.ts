import type { AuthResponseDto } from "./register.dto";

export interface LoginDto {
  email: string;
  password: string;
}

export type LoginResponseDto = AuthResponseDto;
