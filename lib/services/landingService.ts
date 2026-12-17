import { prisma } from "@/lib/prisma";
import type { Berita, Lomba, LandingData, TopStudent } from "@/types/landing";
import { tanggalJakarta } from "@/lib/portfolio/mappers";

function awalHariJakarta(): Date {
  return new Date(`${tanggalJakarta(new Date())}T00:00:00+07:00`);
}

export async function getLandingData(): Promise<LandingData> {
  const [mahasiswaList, beritaList, contests] = await Promise.all([
    prisma.mahasiswaExtend.findMany({
      select: {
        id: true,
        nim: true,
        mahasiswa: {
          select: {
            full_name: true,
            angkatan: true,
            profilePict: true,
            email:true,
          },
        },
        achievements: {
          where: {
            category: { isDisplayed: true },
          },
          select: {
            poin: true,
          },
        },
      },
    }),
    prisma.berita.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    }),
    prisma.contest.findMany({
      // Awal hari ini (WIB): lomba tetap tayang sampai akhir hari tenggatnya.
      where: { isDisplayed: true, deadline: { gte: awalHariJakarta() } },
      orderBy: { deadline: "asc" },
      take: 10,
    }),
  ]);

  const ranked = mahasiswaList
    .map((m) => ({
      profileId: m.id,
      nim: m.nim,
      name: m.mahasiswa.full_name,
      email: m.mahasiswa.email,
      angkatan: Number(m.mahasiswa.angkatan),
      photoUrl: m.mahasiswa.profilePict,
      totalPoin: m.achievements.reduce((sum, a) => sum + a.poin, 0),
      jumlahPortofolio: m.achievements.length,
    }))
    .sort((a, b) => {
      if (b.totalPoin !== a.totalPoin) return b.totalPoin - a.totalPoin;
      if (b.jumlahPortofolio !== a.jumlahPortofolio) {
        return b.jumlahPortofolio - a.jumlahPortofolio;
      }
      return a.nim.localeCompare(b.nim);
    })
    .slice(0, 10);

  const top10: TopStudent[] = ranked.map((m, index) => ({
    rank: index + 1,
    ...m,
  }));

  const berita: Berita[] = beritaList.map((b) => ({
    id: b.id,
    title: b.title,
    excerpt: b.excerpt,
    image: b.image || undefined,
    url: b.url,
  }));

  const lomba: Lomba[] = contests.map((c) => ({
    id: c.id,
    title: c.title,
    tanggal: tanggalJakarta(c.deadline),
    posterUrl: c.thumbnail || undefined,
    link: c.link,
  }));

  return { top10, berita, lomba };
}
