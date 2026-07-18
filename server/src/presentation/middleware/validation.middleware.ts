import { Request, Response, NextFunction } from "express";
import { BadRequestError } from "../../interfaces/errors";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

export function validateRegister(req: Request, _res: Response, next: NextFunction) {
  const errors: string[] = [];
  const { nombre, email, password } = req.body;

  if (!nombre || typeof nombre !== "string" || nombre.trim().length === 0) {
    errors.push("El nombre es requerido");
  }

  if (!email || typeof email !== "string" || !EMAIL_REGEX.test(email)) {
    errors.push("Email inválido");
  }

  if (!password || typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    errors.push(`La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`);
  }

  if (errors.length > 0) {
    next(new BadRequestError(errors.join(". ")));
  } else {
    next();
  }
}

export function validateLogin(req: Request, _res: Response, next: NextFunction) {
  const errors: string[] = [];
  const { email, password } = req.body;

  if (!email || typeof email !== "string" || !EMAIL_REGEX.test(email)) {
    errors.push("Email inválido");
  }

  if (!password || typeof password !== "string" || password.length === 0) {
    errors.push("La contraseña es requerida");
  }

  if (errors.length > 0) {
    next(new BadRequestError(errors.join(". ")));
  } else {
    next();
  }
}

export function validateChangePassword(req: Request, _res: Response, next: NextFunction) {
  const errors: string[] = [];
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || typeof currentPassword !== "string" || currentPassword.length === 0) {
    errors.push("La contraseña actual es requerida");
  }

  if (!newPassword || typeof newPassword !== "string" || newPassword.length < MIN_PASSWORD_LENGTH) {
    errors.push(`La nueva contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`);
  }

  if (currentPassword && newPassword && currentPassword === newPassword) {
    errors.push("La nueva contraseña debe ser diferente a la actual");
  }

  if (errors.length > 0) {
    next(new BadRequestError(errors.join(". ")));
  } else {
    next();
  }
}
