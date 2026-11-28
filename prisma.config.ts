import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
<<<<<<< HEAD
    seed: "tsx prisma/seed.ts"
=======
    seed: "tsx prisma/seed.ts",
>>>>>>> staging
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});