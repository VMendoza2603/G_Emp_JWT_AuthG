import { Router } from "express";
import { EmployeeController } from "../controllers/employee.controller";
import { authenticate, blockDemo, requireRole } from "../middleware/auth.middleware";
import { validate } from "../middleware/validation.middleware";
import {
  createEmployeeSchema,
  employeeQuerySchema,
  idParam,
  updateEmployeeSchema,
} from "../validation/schemas";

const router = Router();
const controller = new EmployeeController();
const admin = requireRole("admin");

router.use(authenticate);

// Lectura: cualquier usuario autenticado (los salarios solo los ve el admin)
router.get("/", validate(employeeQuerySchema, "query"), controller.list);
router.get("/stats", controller.stats);
router.get("/departments", controller.departments);
router.get("/:id", validate(idParam, "params"), controller.getOne);

// Escritura: solo administradores
router.post("/", admin, validate(createEmployeeSchema), controller.create);
router.put("/:id", admin, validate(idParam, "params"), validate(updateEmployeeSchema), controller.update);
router.delete("/:id", admin, blockDemo, validate(idParam, "params"), controller.remove);

export default router;
