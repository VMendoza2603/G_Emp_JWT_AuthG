import type { Rol } from "../../infrastructure/database/models/user.model";

export interface UserEntity {
  id: string;
  googleId?: string;
  nombre: string;
  email: string;
  password: string;
  rol: Rol;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserEntityPublic {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Nunca se expone la contraseña ni el identificador de Google
export function toPublicUser(user: UserEntity): UserEntityPublic {
  const { password: _password, googleId: _googleId, ...publicUser } = user;
  return publicUser;
}
