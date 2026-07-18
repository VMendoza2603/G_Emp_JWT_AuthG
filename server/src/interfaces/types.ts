import { Request } from "express";

export interface JwtPayload {
  id: string;
  email: string;
  rol: string;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}
