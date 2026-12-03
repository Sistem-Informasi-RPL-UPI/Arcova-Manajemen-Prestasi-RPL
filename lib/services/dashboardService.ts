import { prisma } from "@/lib/prisma";
import type { DashboardData } from "@/types/dashboard";
import { buildDashboard } from "@/lib/portfolio/aggregate";
import { angkatanDariNim } from "@/lib/portfolio/mappers";

/**
 * Ringkasan portofolio satu mahasiswa (dipakai /dashboard dan profil publik).
 * Mengembalikan null jika NIM tidak ada.
 *
 * TODO (Auth/SSO): nama asli belum ada di schema. Sementara dipakai
 * "Mahasiswa <NIM>" dan angkatan diturunkan dari 2 digit awal NIM.
 */
export async function getDashboardData(
  /** Cari lewat NIM (dari sesi login) atau lewat id profil publik (UUID). */
  who: { nim: string } | { profileId: string },
  year?: number,
): Promise<DashboardData | null> {
  const mhs = await prisma.mahasiswaExtend.findUnique({
    where: "nim" in who ? { nim: who.nim } : { id: who.profileId },
    select: { id: true, nim: true, mahasiswa: { select: { full_name: true, angkatan: true } } },
  });
  if (!mhs) return null;

  const [categories, achievements] = await Promise.all([
    prisma.category.findMany({
      select: { id: true, title: true, group: { select: { id: true, title: true, order: true } } },
      orderBy: [{ group: { order: "asc" } }, { title: "asc" }],
    }),
    prisma.achievement.findMany({
      where: { mahasiswaId: mhs.id },
      select: { poin: true, identifierMonth: true, categoryId: true },
    }),
  ]);

  return buildDashboard({
    mahasiswa: {
      nim: mhs.nim,
      nama: mhs.mahasiswa.full_name,
      angkatan: Number(mhs.mahasiswa.angkatan) || angkatanDariNim(mhs.nim),
    },
    categories: categories.map((c) => ({
      id: c.id,
      nama: c.title,
      groupId: c.group.id,
      groupNama: c.group.title,
    })),
    rows: achievements.map((a) => ({
      poin: a.poin,
      tanggal: `${a.identifierMonth}-01`, // identifierMonth = "YYYY-MM"
      categoryId: a.categoryId,
    })),
    tahun: year,
  });
}
