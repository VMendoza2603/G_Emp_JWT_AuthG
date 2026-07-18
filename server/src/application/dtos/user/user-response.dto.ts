export interface UserResponseDto {
  id: string;
  nombre: string;
  email: string;
  rol: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateUserDto {
  nombre?: string;
  email?: string;
  rol?: string;
}
