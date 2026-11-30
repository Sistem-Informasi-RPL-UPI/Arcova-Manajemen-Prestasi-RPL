import type { PrismaClient } from "@prisma/client";

/**
 * ============================================================================
 * DATA SEEDER: Contest (tabel: contest)
 * ============================================================================
 * Ubah, tambah, atau hapus data pada array `contestData` di bawah ini.
 * - `deadline`: tanggal batas pendaftaran (Date).
 * - `isDisplayed`: `true` jika lomba ditampilkan ke pengguna, `false` jika disembunyikan.
 */
// Deadline relatif agar contoh lomba selalu masih berlaku saat di-seed.
const hariLagi = (n: number) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

export const contestData = [
  {
    id: "60000000-0000-4000-8000-000000000001",
    title: "IEEExtreme 20.0 - Global Competitive Programming",
    deadline: hariLagi(14),
    link: "https://ieeextreme.org",
    thumbnail: "/uploads/dummy/contest.jpg",
    isDisplayed: true,
  },
  {
    id: "60000000-0000-4000-8000-000000000002",
    title: "SmartIT Competition 2026 - Tech with Soul",
    deadline: hariLagi(30),
    link: "https://smartitcomp.id/daftar",
    thumbnail: "/uploads/dummy/contest.jpg",
    isDisplayed: true,
  },
  {
    id: "60000000-0000-4000-8000-000000000003",
    title: "GEMASTIK XVIII - Pagelaran Mahasisw Nasional TIK",
    deadline: hariLagi(45),
    link: "https://gemastik.kemdikbud.go.id",
    thumbnail: "/uploads/dummy/contest.jpg",
    isDisplayed: false,
  },
  {
    id: "60000000-0000-4000-8000-000000000004",
    title: "RPL Hackathon & UI/UX Innovation Fest UPI Cibiru 2026",
    deadline: hariLagi(60),
    link: "https://himarpl.upi.edu",
    thumbnail: "/uploads/dummy/contest.jpg",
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
        thumbnail: item.thumbnail,
        isDisplayed: item.isDisplayed,
      },
      create: item,
    });
  }

  console.log(`✓ SeedContest: ${contestData.length} data berhasil di-seed.`);
}
