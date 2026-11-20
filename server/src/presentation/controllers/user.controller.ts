import { Response, NextFunction } from "express";
import { AuthService } from "../../application/services/auth.service";
import { AuthRequest } from "../../interfaces/types";

export class UserController {
  constructor(private readonly authService: AuthService) {}

  list = async (_req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await this.authService.listUsers());
    } catch (error) {
      next(error);
    }
  };

  getOne = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await this.authService.getProfile(req.params.id));
    } catch (error) {
      next(error);
    }
  };

  update = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await this.authService.updateUser(req.user!.id, req.params.id, req.body));
    } catch (error) {
      next(error);
    }
  };

  remove = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await this.authService.deleteUser(req.user!.id, req.params.id));
    } catch (error) {
      next(error);
    }
  };
}
