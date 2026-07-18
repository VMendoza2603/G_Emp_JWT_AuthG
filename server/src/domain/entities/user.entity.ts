export interface UserEntity {
  id: string;
  googleId?: string;
  nombre: string;
  email: string;
  password: string;
  rol: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserEntityPublic {
  id: string;
  nombre: string;
  email: string;
  rol: string;
  createdAt: Date;
  updatedAt: Date;
}

export function toPublicUser(user: UserEntity): UserEntityPublic {
  const { password, googleId, ...publicUser } = user;
  return publicUser;
}
