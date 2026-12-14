import "dotenv/config";
import { prisma } from "../lib/prisma";
import { seedMahasiswa } from "./seeders/SeedMahasiswa";
import { seedDosen } from "./seeders/SeedDosen";
import { seedMahasiswaExtend } from "./seeders/SeedMahasiswaExtend";
import { seedCategoryGroup } from "./seeders/SeedCategoryGroup";
import { seedCategory } from "./seeders/SeedCategory";
import { seedAchievement } from "./seeders/SeedAchievement";
import { seedFiles } from "./seeders/SeedFiles";
import { seedContest } from "./seeders/SeedContest";
import { seedBerita } from "./seeders/SeedBerita";

/**
 * Menghapus seluruh data di semua tabel secara berurutan (anak -> induk)
 * agar tidak melanggar constraint Foreign Key sebelum proses seeding.
 */
async function clearDatabase(): Promise<void> {
  console.log("Menghapus seluruh data lama...");

  await prisma.achievement.deleteMany();
  await prisma.category.deleteMany();
  await prisma.categoryGroup.deleteMany();
  await prisma.mahasiswaExtend.deleteMany();
  await prisma.mahasiswa.deleteMany();
  await prisma.dosen.deleteMany();
  await prisma.files.deleteMany();
  await prisma.contest.deleteMany();
  await prisma.berita.deleteMany();

  console.log("✓ Seluruh data lama berhasil dihapus.\n");
}

/**
 * Entry point utama untuk menjalankan seluruh seeder secara berurutan
 * sesuai dependensi relasi tabel (Foreign Key).
 */
async function main(): Promise<void> {
  console.log("Memulai proses seeding database...\n");

  await clearDatabase();

  // 1. Tabel tanpa ketergantungan Foreign Key
  await seedMahasiswa(prisma);
  await seedDosen(prisma);
  await seedCategoryGroup(prisma);

  // 2. Tabel yang bergantung pada Mahasiswa & CategoryGroup
  await seedMahasiswaExtend(prisma);
  await seedCategory(prisma);

  // 3. Tabel yang bergantung pada Category & MahasiswaExtend
  await seedAchievement(prisma);

  // 4. Tabel independen lainnya
  await seedFiles(prisma);
  await seedContest(prisma);
  await seedBerita(prisma);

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
