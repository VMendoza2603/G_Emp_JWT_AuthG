import { Router } from "express";
import passport from "passport";
import { AuthController } from "../controllers/auth.controller";
import { AuthService } from "../../application/services/auth.service";
import { MongooseUserRepository } from "../../infrastructure/repositories/mongoose-user.repository";
import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validation.middleware";
import { loginLimiter, passwordLimiter, registerLimiter } from "../middleware/rate-limit.middleware";
import { changePasswordSchema, loginSchema, registerSchema } from "../validation/schemas";
import { generateToken } from "../../infrastructure/auth/jwt.utils";
import { isGoogleConfigured } from "../../infrastructure/auth/passport";
import { frontendUrl } from "../../config/env";

const router = Router();
const authController = new AuthController(new AuthService(new MongooseUserRepository()));

router.post("/register", registerLimiter, validate(registerSchema), authController.register);
router.post("/login", loginLimiter, validate(loginSchema), authController.login);
router.get("/profile", authenticate, authController.profile);
router.post(
  "/change-password",
  authenticate,
  passwordLimiter,
  validate(changePasswordSchema),
  authController.changePassword
);
router.post("/logout", authenticate, authController.logout);

const oauthUnavailable = { error: { message: "Inicio de sesión con Google no disponible", statusCode: 503 } };

router.get("/google", (req, res, next) => {
  if (!isGoogleConfigured()) return res.status(503).json(oauthUnavailable);
  passport.authenticate("google", { scope: ["profile", "email"], session: false })(req, res, next);
});

router.get("/google/callback", (req, res, next) => {
  if (!isGoogleConfigured()) return res.status(503).json(oauthUnavailable);
  passport.authenticate("google", { session: false }, (err: unknown, user: Express.User | false) => {
    if (err || !user) return res.redirect(`${frontendUrl()}/?error=auth_failed`);
    const token = generateToken({ id: user.id, email: user.email, rol: user.rol });
    // El token viaja en el fragmento (#), que el navegador nunca envía a servidores ni a Referer
    res.redirect(`${frontendUrl()}/auth/callback#token=${encodeURIComponent(token)}`);
  })(req, res, next);
});

export default router;
