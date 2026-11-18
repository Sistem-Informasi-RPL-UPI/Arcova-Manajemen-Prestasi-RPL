import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

/**
 * Best Practice Prisma di Next.js:
 * 1. Gunakan Singleton Pattern pada globalThis agar instance PrismaClient
 *    tidak dibuat ulang setiap kali Hot-Reload (Fast Refresh) berjalan di development.
 * 2. Di Prisma 7 dengan MySQL/MariaDB, kita menggunakan Driver Adapter (PrismaMariaDb).
 */

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient(): PrismaClient {
  const connectionString =
    process.env.DATABASE_URL || "mysql://root:@localhost:3306/si-arcova";
  const adapter = new PrismaMariaDb(connectionString);

  return new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
