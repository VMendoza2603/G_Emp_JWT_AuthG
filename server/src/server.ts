import dotenv from "dotenv";
dotenv.config();

import { configurePassport } from "./infrastructure/auth/passport";
import app from "./app";
import { connectDatabase } from "./infrastructure/database/mongoose";

configurePassport();

const PORT = process.env.PORT || 3000;

async function main() {
  await connectDatabase();

  app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log(`Entorno: ${process.env.NODE_ENV || "development"}`);
  });
}

main().catch((err) => {
  console.error("Error al iniciar el servidor:", err);
  process.exit(1);
});
