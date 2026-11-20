import rateLimit from "express-rate-limit";
import { config } from "../../config/env";

const json = (message: string) => ({ error: { message, statusCode: 429 } });

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: json("Demasiadas solicitudes, intenta de nuevo en unos minutos"),
  skip: () => config.isTest,
});

// Contra fuerza bruta (ISO 27001 A.8.5): solo cuentan los intentos fallidos
const authLimiter = () =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: config.isTest ? 5 : 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: json("Demasiados intentos de acceso, espera 15 minutos"),
  });

export const loginLimiter = authLimiter();
export const registerLimiter = authLimiter();
export const passwordLimiter = authLimiter();
