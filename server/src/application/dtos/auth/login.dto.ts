export interface LoginDto {
  email: string;
  password: string;
}

export interface LoginResponseDto {
  message: string;
  user: {
    id: string;
    nombre: string;
    email: string;
    rol: string;
  };
  token: string;
}
