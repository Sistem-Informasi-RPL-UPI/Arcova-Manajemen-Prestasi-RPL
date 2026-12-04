import type { PrismaClient } from "@prisma/client";
import { MAHASISWA_IDS, mahasiswaData } from "./SeedMahasiswa";

// Re-export agar seeder lain (seperti SeedAchievement) tetap kompatibel.
export { MAHASISWA_IDS };

/**
 * ============================================================================
 * DATA SEEDER: MahasiswaExtend (tabel: mahasiswa_extend)
 * ============================================================================
 * Terhubung langsung dengan data pada `SeedMahasiswa` melalui `id` dan `nim`
 * (NIM diawali "24...").
 * Ubah `totalPrestasi` dan `poins` pada objek di bawah sesuai kebutuhan.
 */
const prestasiOverrides: Record<string, { totalPrestasi: number; poins: number }> = {
  [MAHASISWA_IDS.budi]: { totalPrestasi: 2, poins: 150 },
  [MAHASISWA_IDS.siti]: { totalPrestasi: 1, poins: 100 },
  [MAHASISWA_IDS.andi]: { totalPrestasi: 2, poins: 135 },
  [MAHASISWA_IDS.dewi]: { totalPrestasi: 0, poins: 0 },
  [MAHASISWA_IDS.rizky]: { totalPrestasi: 0, poins: 0 },
  [MAHASISWA_IDS.putri]: { totalPrestasi: 0, poins: 0 },
  [MAHASISWA_IDS.fajar]: { totalPrestasi: 0, poins: 0 },
  [MAHASISWA_IDS.nadia]: { totalPrestasi: 0, poins: 0 },
  [MAHASISWA_IDS.dimas]: { totalPrestasi: 0, poins: 0 },
  [MAHASISWA_IDS.aulia]: { totalPrestasi: 0, poins: 0 },
};

export const mahasiswaExtendData = mahasiswaData.map((mhs) => ({
  id: mhs.id,
  nim: mhs.nim,
  totalPrestasi: prestasiOverrides[mhs.id]?.totalPrestasi ?? 0,
  poins: prestasiOverrides[mhs.id]?.poins ?? 0,
}));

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
