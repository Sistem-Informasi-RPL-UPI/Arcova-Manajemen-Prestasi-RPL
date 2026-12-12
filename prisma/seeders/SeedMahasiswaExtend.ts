
import type { PrismaClient } from "@prisma/client";
import { MAHASISWA_IDS, mahasiswaData } from "./SeedMahasiswa";
import { achievementData } from "./SeedAchievement";

// Re-export agar seeder lain tetap kompatibel.
export { MAHASISWA_IDS };

/**
 * ============================================================================
 * DATA SEEDER: MahasiswaExtend (tabel: mahasiswa_extend)
 * ============================================================================
 *
 * Data dihitung otomatis berdasarkan achievementData.
 *
 * totalPrestasi = Jumlah seluruh prestasi mahasiswa.
 * poins         = Akumulasi poin seluruh prestasi mahasiswa.
 */

const prestasiSummary = achievementData.reduce(
    (acc, achievement) => {
        const mahasiswaId = achievement.mahasiswaId;

        if (!acc[mahasiswaId]) {
            acc[mahasiswaId] = {
                totalPrestasi: 0,
                poins: 0,
            };
        }

        acc[mahasiswaId].totalPrestasi += 1;
        acc[mahasiswaId].poins += achievement.poin;

        return acc;
    },
    {} as Record<
        string,
        {
            totalPrestasi: number;
            poins: number;
        }
    >
);

export const mahasiswaExtendData = mahasiswaData.map((mhs) => ({
    id: mhs.id,
    nim: mhs.nim,
    totalPrestasi: prestasiSummary[mhs.id]?.totalPrestasi ?? 0,
    poins: prestasiSummary[mhs.id]?.poins ?? 0,
}));

export async function seedMahasiswaExtend(
    prisma: PrismaClient
): Promise<void> {
    for (const item of mahasiswaExtendData) {
        await prisma.mahasiswaExtend.upsert({
            where: { id: item.id },
            update: {
                nim: item.nim,
                totalPrestasi: item.totalPrestasi,
                poins: item.poins,
            },
            create: item,
        });
    }

    console.log(
        `✓ SeedMahasiswaExtend: ${mahasiswaExtendData.length} data berhasil di-seed.`
    );
}
