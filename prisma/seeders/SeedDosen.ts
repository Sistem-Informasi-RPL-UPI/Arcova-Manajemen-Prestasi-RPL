import type { PrismaClient } from "@prisma/client";

/**
 * ============================================================================
 * DATA SEEDER: Dosen (tabel: dosen)
 * ============================================================================
 * Ubah, tambah, atau hapus data pada array `dosenData` di bawah ini.
 * - `nip`: Maksimal 10 karakter (unique).
 * - `full_name`: Maksimal 100 karakter.
 */
export const DOSEN_IDS = {
  yuliaRetnowati: "70000000-0000-4000-8000-000000000001",
  fahmiCandraPermana: "70000000-0000-4000-8000-000000000002",
  asyifaImandaSeptiana: "70000000-0000-4000-8000-000000000003",
  radityaMuhammad: "70000000-0000-4000-8000-000000000004",
  dianAnggraini: "70000000-0000-4000-8000-000000000005",
  hendriyana: "70000000-0000-4000-8000-000000000006",
  mochamadIqbalArdimansyah: "70000000-0000-4000-8000-000000000007",
  indiraSyawanodya: "70000000-0000-4000-8000-000000000008",
} as const;

export const dosenData = [
  {
    id: DOSEN_IDS.yuliaRetnowati,
    nip: "9202302199600729201",
    full_name: "Yulia Retnowati, S.Pd., M.T.",
  },
  {
    id: DOSEN_IDS.fahmiCandraPermana,
    nip:
     "199004222024061001",
    full_name: "Fahmi Candra Permana, S.Si., M.T.",
  },
  {
    id: DOSEN_IDS.asyifaImandaSeptiana,
    nip: "920190219920228201",
    full_name: "Asyifa Imanda Septiana, S.Pd., M.Eng.",
  },
  {
    id: DOSEN_IDS.radityaMuhammad,
    nip: "920190219920507101",
    full_name: "Raditya Muhammad, S.T., M.T.",
  },
  {
    id: DOSEN_IDS.dianAnggraini,
    nip: "920190219930526201",
    full_name: "Dian Anggraini, S.ST., M.T.",
  },
  {
    id: DOSEN_IDS.hendriyana,
    nip: "920190219870504101",
    full_name: "Hendriyana, S.T., M.Kom.",
  },
  {
    id: DOSEN_IDS.mochamadIqbalArdimansyah,
    nip: "920190219910328101",
    full_name: "Mochamad Iqbal Ardimansyah, S.T., M.Kom.",
  },
  {
    id: DOSEN_IDS.indiraSyawanodya,
    nip: "920190219920423201",
    full_name: "Indira Syawanodya, M.Kom.",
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
