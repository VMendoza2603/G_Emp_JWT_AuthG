// Uso: npm run seed  (borra la base y carga los datos de demostración)
import { validateConfig } from "./config/env";
import { connectDatabase, disconnectDatabase } from "./infrastructure/database/mongoose";
import { seedDatabase, DEMO_ACCOUNTS } from "./infrastructure/database/seed-data";

async function run() {
  validateConfig();
  await connectDatabase();
  console.log("Seed completado:", await seedDatabase());
  console.log(`  Admin demo    -> ${DEMO_ACCOUNTS.admin.email} / ${DEMO_ACCOUNTS.admin.password}`);
  console.log(`  Consulta demo -> ${DEMO_ACCOUNTS.user.email} / ${DEMO_ACCOUNTS.user.password}`);
  await disconnectDatabase();
}

run().catch((err) => {
  console.error("Error durante el seed:", err.message);
  process.exit(1);
});
