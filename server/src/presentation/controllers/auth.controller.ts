import { Response, NextFunction } from "express";
import { AuthService } from "../../application/services/auth.service";
import { AuthRequest } from "../../interfaces/types";

// La entrada ya llega validada y normalizada por los esquemas zod de las rutas
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.status(201).json(await this.authService.register(req.body));
    } catch (error) {
      next(error);
    }
  };

  login = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await this.authService.login(req.body));
    } catch (error) {
      next(error);
    }
  };

  profile = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await this.authService.getProfile(req.user!.id));
    } catch (error) {
      next(error);
    }
  };

  changePassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await this.authService.changePassword(req.user!.id, req.body));
    } catch (error) {
      next(error);
    }
  };

  logout = async (_req: AuthRequest, res: Response) => {
    res.json({ message: "Sesión cerrada exitosamente" });
  };
}
