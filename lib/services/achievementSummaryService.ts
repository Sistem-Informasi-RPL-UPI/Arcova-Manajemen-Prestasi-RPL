
import type { Prisma } from "@prisma/client";

/**
 * Menghitung ulang total prestasi dan total poin
 * berdasarkan seluruh achievement milik satu mahasiswa.
 *
 * Gunakan di dalam transaksi Prisma agar perubahan
 * achievement dan rekap mahasiswa tetap konsisten.
 */
export async function recalculateAchievementSummary(
  tx: Prisma.TransactionClient,
  mahasiswaId: string,
) {
  const rekap = await tx.achievement.aggregate({
    where: { mahasiswaId },
    _sum: {
      poin: true,
    },
    _count: {
      _all: true,
    },
  });

  const totalPrestasi = rekap._count._all;
  const poins = rekap._sum.poin ?? 0;

  return tx.mahasiswaExtend.update({
    where: { id: mahasiswaId },
    data: {
      totalPrestasi,
      poins,
    },
    select: {
      id: true,
      totalPrestasi: true,
      poins: true,
    },
  });

}
