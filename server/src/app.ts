// Entrada de la API. Vercel la detecta automáticamente (Express zero-config: src/app.ts);
// en local se arranca con src/server.ts.
import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import passport from "passport";
import routes from "./presentation/routes";
import { config, validateConfig } from "./config/env";
import { connectDatabase } from "./infrastructure/database/mongoose";
import { configurePassport } from "./infrastructure/auth/passport";
import { apiLimiter } from "./presentation/middleware/rate-limit.middleware";
import { errorHandler } from "./presentation/middleware/error-handler.middleware";

configurePassport();

const app = express();

app.set("trust proxy", 1);
// Parser simple: ?a[b]=c no se convierte en objeto (evita inyección de operadores)
app.set("query parser", "simple");
app.disable("x-powered-by");

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => callback(null, !origin || config.frontendUrls.includes(origin)),
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "100kb" }));
app.use(passport.initialize());

// Conexión perezosa y cacheada a MongoDB: sirve en local y en serverless
app.use(async (_req, res, next) => {
  try {
    validateConfig();
    await connectDatabase();
    next();
  } catch (error) {
    if (!config.isTest) console.error("Error de inicialización:", (error as Error).message);
    res.status(503).json({ error: { message: "Servicio no disponible temporalmente", statusCode: 503 } });
  }
});

const health = (_req: express.Request, res: express.Response) => {
  res.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
};
app.get("/health", health);
app.get("/api/health", health);

app.use("/api", apiLimiter, routes);

app.use((_req, res) => {
  res.status(404).json({ error: { message: "Ruta no encontrada", statusCode: 404 } });
});

app.use(errorHandler);

export default app;
