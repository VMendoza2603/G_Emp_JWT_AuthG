import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

// Hash ficticio para comparar cuando el email no existe: iguala el tiempo de respuesta
// y evita revelar qué cuentas existen
const DUMMY_HASH = "$2a$12$CwTycUXWue0Thq9StjUM0uJ8.0nC0bRGGxZh0yQ8bVqY0yZ1z5x3K";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  if (!hash) {
    await bcrypt.compare(password, DUMMY_HASH);
    return false;
  }
  return bcrypt.compare(password, hash);
}
