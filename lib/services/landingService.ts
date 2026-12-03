import { prisma } from "@/lib/prisma";
import type { Lomba, LandingData } from "@/types/landing";
import { buildTop10 } from "@/lib/portfolio/aggregate";
import { angkatanDariNim, tanggalJakarta } from "@/lib/portfolio/mappers";

function awalHariJakarta(): Date {
  return new Date(`${tanggalJakarta(new Date())}T00:00:00+07:00`);
}

export async function getLandingData(): Promise<LandingData> {
  const [grouped, contests] = await Promise.all([
    // Satu baris per mahasiswa (hanya agregat), bukan semua achievement.
    prisma.achievement.groupBy({
      by: ["mahasiswaId"],
      _sum: { poin: true },
      _count: { _all: true },
    }),
    prisma.contest.findMany({
      // Awal hari ini (WIB): lomba tetap tayang sampai akhir hari tenggatnya.
      where: { isDisplayed: true, deadline: { gte: awalHariJakarta() } },
      orderBy: { deadline: "asc" },
      take: 10,
    }),
  ]);

  const mhs = await prisma.mahasiswaExtend.findMany({
    where: { id: { in: grouped.map((g) => g.mahasiswaId) } },
    select: { id: true, nim: true, mahasiswa: { select: { full_name: true, angkatan: true } } },
  });
  const mhsById = new Map(mhs.map((m) => [m.id, m]));

  const top10 = buildTop10(
    grouped.flatMap((g) => {
      const m = mhsById.get(g.mahasiswaId);
      if (!m) return [];
      const nim = m.nim;
      return [
        {
          profileId: g.mahasiswaId,
          nim,
          nama: m.mahasiswa.full_name,
          angkatan: Number(m.mahasiswa.angkatan) || angkatanDariNim(nim),
          totalPoin: g._sum.poin ?? 0,
          jumlahPortofolio: g._count._all,
        },
      ];
    }),
  );

  const lomba: Lomba[] = contests.map((c) => ({
    id: c.id,
    title: c.title,
    tanggal: tanggalJakarta(c.deadline),
    posterUrl: c.thumbnail || undefined,
    link: c.link,
  }));

  return { top10, lomba };
}
