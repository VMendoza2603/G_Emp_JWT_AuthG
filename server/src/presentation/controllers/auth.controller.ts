import { Request, Response, NextFunction } from "express";
import { AuthService } from "../../application/services/auth.service";
import { BadRequestError } from "../../interfaces/errors";
import type { RegisterDto } from "../../application/dtos/auth/register.dto";
import type { LoginDto } from "../../application/dtos/auth/login.dto";
import type { ChangePasswordDto } from "../../application/dtos/auth/change-password.dto";

const emailRegex = /^[^\s@]{2,}@[^\s@]{2,}\.[a-zA-Z]{2,}$/;

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { nombre, email, password } = req.body;

      if (!nombre || nombre.trim().length < 3) {
        throw new BadRequestError("El nombre debe tener al menos 3 caracteres");
      }
      if (!email || !emailRegex.test(email.trim())) {
        throw new BadRequestError("El email no tiene un formato válido");
      }
      if (!password || password.length < 6) {
        throw new BadRequestError("La contraseña debe tener al menos 6 caracteres");
      }

      const dto: RegisterDto = { nombre: nombre.trim(), email: email.trim(), password };
      const result = await this.authService.register(dto);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;

      if (!email || !email.trim()) {
        throw new BadRequestError("El email es obligatorio");
      }
      if (!password) {
        throw new BadRequestError("La contraseña es obligatoria");
      }

      const dto: LoginDto = { email: email.trim(), password };
      const result = await this.authService.login(dto);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  profile = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).user.id;
      const result = await this.authService.getProfile(userId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  changePassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).user.id;
      const dto: ChangePasswordDto = req.body;
      const result = await this.authService.changePassword(userId, dto);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  logout = async (_req: Request, res: Response, _next: NextFunction) => {
    res.status(200).json({ message: "Sesión cerrada exitosamente" });
  };
}
