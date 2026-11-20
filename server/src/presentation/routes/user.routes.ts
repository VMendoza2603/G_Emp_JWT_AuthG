import { Router } from "express";
import { UserController } from "../controllers/user.controller";
import { AuthService } from "../../application/services/auth.service";
import { MongooseUserRepository } from "../../infrastructure/repositories/mongoose-user.repository";
import { authenticate, blockDemo, requireRole } from "../middleware/auth.middleware";
import { validate } from "../middleware/validation.middleware";
import { idParam, updateUserSchema } from "../validation/schemas";

const router = Router();
const userController = new UserController(new AuthService(new MongooseUserRepository()));

// Gestión de usuarios: exclusiva de administradores
router.use(authenticate, requireRole("admin"));

router.get("/", userController.list);
router.get("/:id", validate(idParam, "params"), userController.getOne);
router.put("/:id", blockDemo, validate(idParam, "params"), validate(updateUserSchema), userController.update);
router.delete("/:id", blockDemo, validate(idParam, "params"), userController.remove);

export default router;
