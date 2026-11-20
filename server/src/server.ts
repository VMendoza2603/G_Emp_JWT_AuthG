// Arranque local: npm run dev / npm start (en Vercel se usa src/app.ts)
import { config, validateConfig } from "./config/env";
import { connectDatabase } from "./infrastructure/database/mongoose";
import app from "./app";

async function main() {
  validateConfig();
  await connectDatabase();
  app.listen(config.port, () => {
    console.log(`Servidor corriendo en http://localhost:${config.port}`);
    console.log(`Entorno: ${config.nodeEnv}`);
  });
}

main().catch((err) => {
  console.error("Error al iniciar el servidor:", err.message);
  process.exit(1);
});
