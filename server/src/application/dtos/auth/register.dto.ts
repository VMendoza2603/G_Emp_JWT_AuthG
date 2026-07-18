export interface RegisterDto {
  nombre: string;
  email: string;
  password: string;
}

export interface RegisterResponseDto {
  message: string;
  user: {
    id: string;
    nombre: string;
    email: string;
    rol: string;
  };
  token: string;
}
