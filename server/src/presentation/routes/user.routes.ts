import { Router } from "express";
import { UserController } from "../controllers/user.controller";
import { AuthService } from "../../application/services/auth.service";
import { MongooseUserRepository } from "../../infrastructure/repositories/mongoose-user.repository";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

const userRepository = new MongooseUserRepository();
const authService = new AuthService(userRepository);
const userController = new UserController(authService);

router.get("/", authenticate, userController.list);
router.get("/:id", authenticate, userController.getOne);
router.put("/:id", authenticate, userController.update);
router.delete("/:id", authenticate, userController.remove);

export default router;
