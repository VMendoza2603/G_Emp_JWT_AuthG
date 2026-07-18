import { Request, Response, NextFunction } from "express";
import { AppError } from "../../interfaces/errors";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        message: err.message,
        statusCode: err.statusCode,
      },
    });
    return;
  }

  console.error("Error no manejado:", err);

  res.status(500).json({
    error: {
      message: "Error interno del servidor",
      statusCode: 500,
    },
  });
}
