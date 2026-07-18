import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../../infrastructure/auth/jwt.utils";
import { UnauthorizedError } from "../../interfaces/errors";

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw new UnauthorizedError("Token no proporcionado");
    }

    const parts = authHeader.split(" ");
    if (parts.length !== 2 || parts[0] !== "Bearer") {
      throw new UnauthorizedError("Formato de token inválido");
    }

    const token = parts[1];
    const decoded = verifyToken(token);
    (req as any).user = decoded;
    next();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      next(error);
    } else {
      next(new UnauthorizedError("Token inválido o expirado"));
    }
  }
}
