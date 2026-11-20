import jwt, { SignOptions } from "jsonwebtoken";
import { config } from "../../config/env";
import { JwtPayload } from "../../interfaces/types";

function getSecret(): string {
  if (!config.jwtSecret) {
    throw new Error("JWT_SECRET es requerido en las variables de entorno");
  }
  return config.jwtSecret;
}

export function generateToken(payload: JwtPayload): string {
  const options: SignOptions = {
    algorithm: "HS256",
    expiresIn: config.jwtExpiresIn as SignOptions["expiresIn"],
  };
  return jwt.sign({ ...payload }, getSecret(), options);
}

// Algoritmo fijado: evita ataques de confusión de algoritmo ("alg": "none", etc.)
export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, getSecret(), { algorithms: ["HS256"] }) as JwtPayload;
}
