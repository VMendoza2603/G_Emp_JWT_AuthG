import { Router } from "express";
import passport from "passport";
import { AuthController } from "../controllers/auth.controller";
import { AuthService } from "../../application/services/auth.service";
import { MongooseUserRepository } from "../../infrastructure/repositories/mongoose-user.repository";
import { authenticate } from "../middleware/auth.middleware";
import { generateToken } from "../../infrastructure/auth/jwt.utils";
import {
  validateRegister,
  validateLogin,
  validateChangePassword,
} from "../middleware/validation.middleware";

const router = Router();

const userRepository = new MongooseUserRepository();
const authService = new AuthService(userRepository);
const authController = new AuthController(authService);

router.post("/register", validateRegister, authController.register);
router.post("/login", validateLogin, authController.login);
router.get("/profile", authenticate, authController.profile);
router.post("/change-password", authenticate, validateChangePassword, authController.changePassword);
router.post("/logout", authenticate, authController.logout);

router.get("/google", (req, res, next) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(503).json({ error: { message: "Google OAuth no configurado. Configure GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET en .env", statusCode: 503 } });
  }
  passport.authenticate("google", { scope: ["profile", "email"] })(req, res, next);
});

router.get("/google/callback", (req, res, next) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(503).json({ error: { message: "Google OAuth no configurado", statusCode: 503 } });
  }
  passport.authenticate("google", { session: false, failureRedirect: `${process.env.FRONTEND_URL || "http://localhost:5173"}/?error=auth_failed` })(req, res, () => {
    const user = req.user as any;
    const token = generateToken({ id: user._id.toString(), email: user.email, rol: user.rol });
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    res.redirect(`${frontendUrl}/auth/callback?token=${token}`);
  });
});

export default router;
