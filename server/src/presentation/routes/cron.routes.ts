import { Router } from "express";
import crypto from "crypto";
import { config } from "../../config/env";
import { seedDatabase } from "../../infrastructure/database/seed-data";

const router = Router();

// Comparación en tiempo constante del secreto que envía Vercel Cron
function isAuthorized(header = ""): boolean {
  if (!config.cronSecret) return false;
  const expected = Buffer.from(`Bearer ${config.cronSecret}`);
  const received = Buffer.from(header);
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

// Restaura los datos de demostración cada día (ver vercel.json → crons)
router.get("/reset-demo", async (req, res, next) => {
  try {
    if (!isAuthorized(req.headers.authorization)) {
      return res.status(401).json({ error: { message: "No autorizado", statusCode: 401 } });
    }
    res.json({ message: "Datos de demostración restaurados", ...(await seedDatabase()) });
  } catch (error) {
    next(error);
  }
});

export default router;
