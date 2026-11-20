import { Router } from "express";
import authRoutes from "./auth.routes";
import userRoutes from "./user.routes";
import employeeRoutes from "./employee.routes";
import cronRoutes from "./cron.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/employees", employeeRoutes);
router.use("/cron", cronRoutes);

export default router;
