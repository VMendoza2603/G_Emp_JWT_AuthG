import { Request } from "express";
import type { Rol } from "../infrastructure/database/models/user.model";

export interface JwtPayload {
  id: string;
  email: string;
  rol: Rol;
}

// Usuario autenticado, leído de la base en cada petición (el rol siempre está vigente)
export interface CurrentUser {
  id: string;
  email: string;
  rol: Rol;
  isDemo: boolean;
}

// passport declara req.user como Express.User: se amplía con los datos del usuario actual
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface User extends CurrentUser {}
  }
}

export type AuthRequest = Request;
