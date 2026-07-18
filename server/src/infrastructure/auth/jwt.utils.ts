import jwt, { SignOptions } from "jsonwebtoken";
import { JwtPayload } from "../../interfaces/types";

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET es requerido en las variables de entorno");
  }
  return secret;
}

export function generateToken(payload: JwtPayload): string {
  const options: SignOptions = {
    expiresIn: (process.env.JWT_EXPIRES_IN || "1h") as jwt.SignOptions["expiresIn"],
  };
  return jwt.sign(payload as object, getSecret(), options);
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, getSecret()) as JwtPayload;
}
