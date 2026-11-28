import type { Prisma, PrismaClient } from "@prisma/client";
import { CATEGORY_IDS } from "./SeedCategory";
import { MAHASISWA_IDS } from "./SeedMahasiswaExtend";

/**
 * ============================================================================
 * DATA SEEDER: Achievement (tabel: achievement)
 * ============================================================================
 * Ubah, tambah, atau hapus data pada array `achievementData` di bawah ini.
 * - `categoryId` merujuk ke `CATEGORY_IDS` dari SeedCategory.
 * - `mahasiswaId` merujuk ke `MAHASISWA_IDS` dari SeedMahasiswaExtend.
 * - `identifierMonth` menggunakan format "YYYY-MM" (maksimal 7 karakter).
 */
export const achievementData: Array<{
  id: string;
  categoryId: string;
  mahasiswaId: string;
  poin: number;
  identifierMonth: string;
  data: Prisma.InputJsonValue;
}> = [
  {
    id: "40000000-0000-4000-8000-000000000001",
    categoryId: CATEGORY_IDS.lombaNasional,
    mahasiswaId: MAHASISWA_IDS.budi,
    poin: 75,
    identifierMonth: "2026-09",
    data: {
      nama_lomba: "GEMASTIK XVIII - Pemrograman",
      tingkat: "Nasional",
      peringkat: "Juara 1",
      sertifikat: "/uploads/certificates/gemastik-budi.pdf",
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000002",
    categoryId: CATEGORY_IDS.jurnalIlmiah,
    mahasiswaId: MAHASISWA_IDS.budi,
    poin: 75,
    identifierMonth: "2026-10",
    data: {
      judul_artikel: "Optimasi Klasifikasi Citra Medis Menggunakan CNN",
      nama_jurnal: "Jurnal Teknologi Informasi Indonesia",
      indeksasi: "Sinta 1-2",
      nilai_reviewer: 88,
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000003",
    categoryId: CATEGORY_IDS.lombaNasional,
    mahasiswaId: MAHASISWA_IDS.siti,
    poin: 100,
    identifierMonth: "2026-11",
    data: {
      nama_lomba: "ICPC Asia Regional Contest",
      tingkat: "Internasional",
      peringkat: "Juara 1",
      sertifikat: "/uploads/certificates/icpc-siti.pdf",
    },
  },
];

export async function seedAchievement(prisma: PrismaClient): Promise<void> {
  for (const item of achievementData) {
    await prisma.achievement.upsert({
      where: { id: item.id },
      update: {
        categoryId: item.categoryId,
        mahasiswaId: item.mahasiswaId,
        poin: item.poin,
        identifierMonth: item.identifierMonth,
        data: item.data,
      },
      create: item,
    });
  }

  console.log(`✓ SeedAchievement: ${achievementData.length} data berhasil di-seed.`);
}
