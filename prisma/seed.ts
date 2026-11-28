import "dotenv/config";
import { prisma } from "../lib/prisma";
import { seedMahasiswaExtend } from "./seeders/SeedMahasiswaExtend";
import { seedCategoryGroup } from "./seeders/SeedCategoryGroup";
import { seedCategory } from "./seeders/SeedCategory";
import { seedAchievement } from "./seeders/SeedAchievement";
import { seedFiles } from "./seeders/SeedFiles";
import { seedContest } from "./seeders/SeedContest";

/**
 * Entry point utama untuk menjalankan seluruh seeder secara berurutan
 * sesuai dependensi relasi tabel (Foreign Key).
 */
async function main(): Promise<void> {
  console.log("Memulai proses seeding database...\n");

  // 1. Tabel tanpa ketergantungan Foreign Key
  await seedMahasiswaExtend(prisma);
  await seedCategoryGroup(prisma);

  // 2. Tabel yang bergantung pada CategoryGroup
  await seedCategory(prisma);

  // 3. Tabel yang bergantung pada Category & MahasiswaExtend
  await seedAchievement(prisma);

  // 4. Tabel independen lainnya
  await seedFiles(prisma);
  await seedContest(prisma);

  console.log("\nSemua seeder berhasil dijalankan!");
}

main()
  .catch((error) => {
    console.error("Terjadi kesalahan saat menjalankan seeder:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
