import type { PrismaClient } from "@prisma/client";

/**
 * ============================================================================
 * DATA SEEDER: Contest (tabel: contest)
 * ============================================================================
 * Ubah, tambah, atau hapus data pada array `contestData` di bawah ini.
 * - `deadline`: tanggal batas pendaftaran (Date).
 * - `isDisplayed`: `true` jika lomba ditampilkan ke pengguna, `false` jika disembunyikan.
 */
export const contestData = [
  {
    id: "60000000-0000-4000-8000-000000000001",
    title: "GEMASTIK XIX Tahun 2027",
    deadline: new Date("2027-06-30T23:59:59.000Z"),
    link: "https://gemastik.kemdikbud.go.id",
    isDisplayed: true,
  },
  {
    id: "60000000-0000-4000-8000-000000000002",
    title: "Program Kreativitas Mahasiswa (PKM) 2027",
    deadline: new Date("2027-03-15T23:59:59.000Z"),
    link: "https://simbelmawa.kemdikbud.go.id",
    isDisplayed: true,
  },
  {
    id: "60000000-0000-4000-8000-000000000003",
    title: "Hackathon Inovasi Digital Kampus (Draft)",
    deadline: new Date("2027-08-01T23:59:59.000Z"),
    link: "https://example.com/hackathon-2027",
    isDisplayed: false,
  },
];

export async function seedContest(prisma: PrismaClient): Promise<void> {
  for (const item of contestData) {
    await prisma.contest.upsert({
      where: { id: item.id },
      update: {
        title: item.title,
        deadline: item.deadline,
        link: item.link,
        isDisplayed: item.isDisplayed,
      },
      create: item,
    });
  }

  console.log(`✓ SeedContest: ${contestData.length} data berhasil di-seed.`);
}
