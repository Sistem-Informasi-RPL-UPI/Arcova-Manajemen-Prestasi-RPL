import { prisma } from "@/lib/prisma";
import type { DashboardData } from "@/types/dashboard";
import { buildDashboard } from "@/lib/portfolio/aggregate";

type DashboardUser =
  | { nim: string }
  | { profileId: string };

export async function getDashboardData(
  who: DashboardUser,
  year?: number,
): Promise<DashboardData | null> {
  const mhs = await prisma.mahasiswaExtend.findUnique({
    where:
      "nim" in who
        ? { nim: who.nim }
        : { id: who.profileId },
    select: {
      id: true,
      nim: true,
      mahasiswa: {
        select: {
          full_name: true,
          angkatan: true,
          email: true,
          profilePict: true,
        },
      },
    },
  });

  if (!mhs) return null;

  const [categories, achievements] = await Promise.all([
    prisma.category.findMany({
      where: { isDisplayed: true },
      select: {
        id: true,
        title: true,
        group: {
          select: {
            id: true,
            title: true,
            order: true,
          },
        },
      },
      orderBy: [
        { group: { order: "asc" } },
        { title: "asc" },
      ],
    }),

    prisma.achievement.findMany({
      where: {
        mahasiswaId: mhs.id,
        category: { isDisplayed: true },
      },
      select: {
        poin: true,
        identifierMonth: true,
        categoryId: true,
      },
    }),
  ]);

  const dashboard = buildDashboard({
    mahasiswa: {
      nim: mhs.nim,
      nama: mhs.mahasiswa.full_name,
      angkatan: Number(mhs.mahasiswa.angkatan),
    },

    categories: categories.map((c) => ({
      id: c.id,
      nama: c.title,
      groupId: c.group.id,
      groupNama: c.group.title,
    })),

    rows: achievements.map((a) => ({
      poin: a.poin,
      tanggal: `${a.identifierMonth}-01`,
      categoryId: a.categoryId,
    })),

    tahun: year,
  });

  return {
    ...dashboard,
    mahasiswa: {
      ...dashboard.mahasiswa,
      email: mhs.mahasiswa.email,
      foto: mhs.mahasiswa.profilePict,
    },
  };
}
