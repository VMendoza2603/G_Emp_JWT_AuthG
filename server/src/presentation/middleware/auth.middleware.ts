import { Response, NextFunction } from "express";
import { verifyToken } from "../../infrastructure/auth/jwt.utils";
import { UserModel, Rol } from "../../infrastructure/database/models/user.model";
import { ForbiddenError, UnauthorizedError } from "../../interfaces/errors";
import { AuthRequest } from "../../interfaces/types";

export async function authenticate(req: AuthRequest, _res: Response, next: NextFunction) {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) {
    return next(new UnauthorizedError("Token no proporcionado"));
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    return next(new UnauthorizedError("Token inválido o expirado"));
  }

  try {
    // Se consulta el usuario: si fue eliminado o cambió de rol, el token viejo deja de dar acceso
    const user = await UserModel.findById(payload.id).select("email rol isDemo").lean();
    if (!user) return next(new UnauthorizedError("Usuario no encontrado"));
    req.user = { id: String(user._id), email: user.email, rol: user.rol, isDemo: user.isDemo };
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...roles: Rol[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.rol)) {
      return next(new ForbiddenError("No tienes permiso para realizar esta acción"));
    }
    next();
  };
}

// Las cuentas demo públicas pueden explorar y crear, pero no eliminar datos ni cambiar roles
export function blockDemo(req: AuthRequest, _res: Response, next: NextFunction) {
  if (req.user?.isDemo) {
    return next(new ForbiddenError("Acción no disponible en la cuenta demo"));
  }
  next();
}
