import type { PrismaClient } from "@prisma/client";

/**
 * ============================================================================
 * DATA SEEDER: Dosen (tabel: dosen)
 * ============================================================================
 * Ubah, tambah, atau hapus data pada array `dosenData` di bawah ini.
 * - `nip`: 18 digit angka (unique), sama seperti yang diketik mahasiswa di form prestasi.
 * - Dosen hanya data rujukan untuk form (tidak punya login).
 * - `full_name`: Maksimal 100 karakter.
 */
export const DOSEN_IDS = {
  ahmadFauzi: "70000000-0000-4000-8000-000000000001",
} as const;

export const dosenData = [
  {
    id: DOSEN_IDS.ahmadFauzi,
    nip: "198501012010011001",
    full_name: "Dr. Ahmad Fauzi, M.Kom.",
  },
];

export async function seedDosen(prisma: PrismaClient): Promise<void> {
  for (const item of dosenData) {
    await prisma.dosen.upsert({
      where: { id: item.id },
      update: {
        nip: item.nip,
        full_name: item.full_name,
      },
      create: item,
    });
  }

  console.log(`✓ SeedDosen: ${dosenData.length} data berhasil di-seed.`);
}
