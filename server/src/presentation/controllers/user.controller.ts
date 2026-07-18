import { Request, Response, NextFunction } from "express";
import { AuthService } from "../../application/services/auth.service";
import type { UpdateUserDto } from "../../application/dtos/user/user-response.dto";

export class UserController {
  constructor(private readonly authService: AuthService) {}

  list = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const users = await this.authService.listUsers();
      res.status(200).json(users);
    } catch (error) {
      next(error);
    }
  };

  getOne = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const user = await this.authService.getProfile(id);
      res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const dto: UpdateUserDto = req.body;
      const user = await this.authService.updateUser(id, dto);
      res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const result = await this.authService.deleteUser(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };
}
