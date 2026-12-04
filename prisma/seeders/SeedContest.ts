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
    title: "DATA SLAYER 4.0 - Data for Bridging Indonesia’s Education Gap",
    deadline: hariLagi(14),
    link: "https://ieeextreme.org",
    thumbnail: "/dummy/lomba/lomba1.jpg",
    isDisplayed: true,
  },
  {
    id: "60000000-0000-4000-8000-000000000002",
    title: "Web Design Competition Techno Versary Vol. II!",
    deadline: hariLagi(30),
    link: "https://smartitcomp.id/daftar",
    thumbnail: "/dummy/lomba/lomba2.jpg",
    isDisplayed: true,
  },
  {
    id: "60000000-0000-4000-8000-000000000003",
    title: "IT COMPETITION INVOFEST 2026 - Smart Ecosystem: Digital Solutions for a Sustainable Future",
    deadline: hariLagi(45),
    link: "https://gemastik.kemdikbud.go.id",
    thumbnail: "/dummy/lomba/lomba3.jpg",
    isDisplayed: true,
  },
  {
    id: "60000000-0000-4000-8000-000000000004",
    title: "MILAD IT FEST-19 - UI/UX & HACKATHON",
    deadline: hariLagi(60),
    link: "https://himarpl.upi.edu",
    thumbnail: "/dummy/lomba/lomba4.jpg",
    isDisplayed: true,
  },
  {
    id: "60000000-0000-4000-8000-000000000004",
    title: "FSTIVAL 2.0 UI/UX Competition - Transforming Concept into Reality",
    deadline: hariLagi(60),
    link: "https://himarpl.upi.edu",
    thumbnail: "/dummy/lomba/lomba5.jpg",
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
