import type { PrismaClient } from "@prisma/client";

/**
 * ============================================================================
 * DATA SEEDER: MahasiswaExtend (tabel: mahasiswa_extend)
 * ============================================================================
 * Ubah, tambah, atau hapus data pada array `mahasiswaExtendData` di bawah ini.
 * `id` menggunakan UUID tetap agar seeder bersifat idempoten (aman dijalankan ulang)
 * dan mudah direferensikan oleh tabel `achievement`.
 */
export const MAHASISWA_IDS = {
  budi: "10000000-0000-4000-8000-000000000001",
  siti: "10000000-0000-4000-8000-000000000002",
  andi: "10000000-0000-4000-8000-000000000003",
} as const;

export const mahasiswaExtendData = [
  {
    id: MAHASISWA_IDS.budi,
    nim: "2201010001", // Maksimal 10 karakter (unique)
    totalPrestasi: 2,
    poins: 150,
  },
  {
    id: MAHASISWA_IDS.siti,
    nim: "2201010002",
    totalPrestasi: 1,
    poins: 100,
  }, 
  {
    id: MAHASISWA_IDS.andi,
    nim: "2201010003",
    totalPrestasi: 0,
    poins: 0,
  },
];

export async function seedMahasiswaExtend(prisma: PrismaClient): Promise<void> {
  for (const item of mahasiswaExtendData) {
    await prisma.mahasiswaExtend.upsert({
      where: { id: item.id },
      update: {
        nim: item.nim,
        totalPrestasi: item.totalPrestasi,
        poins: item.poins,
      },
      create: item,
    });
  }

  console.log(`✓ SeedMahasiswaExtend: ${mahasiswaExtendData.length} data berhasil di-seed.`);
}
