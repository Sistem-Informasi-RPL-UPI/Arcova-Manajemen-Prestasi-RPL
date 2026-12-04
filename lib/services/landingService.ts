import { prisma } from "@/lib/prisma";
import type { Lomba, LandingData, TopStudent } from "@/types/landing";
import { tanggalJakarta } from "@/lib/portfolio/mappers";

function awalHariJakarta(): Date {
  return new Date(`${tanggalJakarta(new Date())}T00:00:00+07:00`);
}

export async function getLandingData(): Promise<LandingData> {
  const [mahasiswaList, contests] = await Promise.all([
    prisma.mahasiswaExtend.findMany({
      orderBy: [{ poins: "desc" }, { totalPrestasi: "desc" }, { nim: "asc" }],
      take: 10,
      select: {
        id: true,
        nim: true,
        poins: true,
        totalPrestasi: true,
        mahasiswa: {
          select: {
            full_name: true,
            angkatan: true,
          },
        },
      },
    }),
    prisma.contest.findMany({
      // Awal hari ini (WIB): lomba tetap tayang sampai akhir hari tenggatnya.
      where: { isDisplayed: true, deadline: { gte: awalHariJakarta() } },
      orderBy: { deadline: "asc" },
      take: 10,
    }),
  ]);

  const top10: TopStudent[] = mahasiswaList.map((m, index) => ({
    rank: index + 1,
    profileId: m.id,
    nim: m.nim,
    name: m.mahasiswa.full_name,
    angkatan: Number(m.mahasiswa.angkatan),
    totalPoin: m.poins,
    jumlahPortofolio: m.totalPrestasi,
  }));

  const lomba: Lomba[] = contests.map((c) => ({
    id: c.id,
    title: c.title,
    tanggal: tanggalJakarta(c.deadline),
    posterUrl: c.thumbnail || undefined,
    link: c.link,
  }));

  return { top10, lomba };
}
