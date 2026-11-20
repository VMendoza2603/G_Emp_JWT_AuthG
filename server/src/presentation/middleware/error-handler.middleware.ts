import { Request, Response, NextFunction } from "express";
import { AppError } from "../../interfaces/errors";
import { config } from "../../config/env";

const send = (res: Response, statusCode: number, message: string) =>
  res.status(statusCode).json({ error: { message, statusCode } });

export function errorHandler(err: Error & Record<string, any>, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) return send(res, err.statusCode, err.message);
  if (err.type === "entity.parse.failed") return send(res, 400, "JSON inválido");
  if (err.type === "entity.too.large") return send(res, 413, "La solicitud es demasiado grande");
  if (err.name === "CastError") return send(res, 400, "ID inválido");
  if (err.name === "ValidationError") return send(res, 400, "Datos inválidos");
  if (err.code === 11000) return send(res, 409, "El registro ya existe");

  // Los errores internos no exponen detalles al cliente (ISO 27001 A.8.12)
  if (!config.isTest) console.error("Error no manejado:", err);
  send(res, 500, "Error interno del servidor");
}
