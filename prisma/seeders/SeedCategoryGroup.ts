import type { PrismaClient } from "@prisma/client";

/**
 * ============================================================================
 * DATA SEEDER: CategoryGroup (tabel: category_group)
 * ============================================================================
 */

export const CATEGORY_GROUP_IDS = {
    groupA: "20000000-0000-4000-8000-000000000001",
    groupB: "20000000-0000-4000-8000-000000000002",
    groupC: "20000000-0000-4000-8000-000000000003",
    groupD: "20000000-0000-4000-8000-000000000004",
    groupE: "20000000-0000-4000-8000-000000000005",
    groupF: "20000000-0000-4000-8000-000000000006",
    groupG: "20000000-0000-4000-8000-000000000007",
} as const;

export const categoryGroupData = [
    {
        id: CATEGORY_GROUP_IDS.groupA,
        title: "Pengalaman Belajar dari Program Pembinaan Mahasiswa",
        order: 1,
    },
    {
        id: CATEGORY_GROUP_IDS.groupB,
        title: "Pengalaman Belajar dan Prestasi dari Kompetisi",
        order: 2,
    },
    {
        id: CATEGORY_GROUP_IDS.groupC,
        title: "Pengalaman Belajar dan Prestasi dari Festival",
        order: 3,
    },
    {
        id: CATEGORY_GROUP_IDS.groupD,
        title: "Pengalaman Belajar dari Kegiatan Pelatihan atau Workshop",
        order: 4,
    },
    {
        id: CATEGORY_GROUP_IDS.groupE,
        title: "Pengalaman Belajar dari Kreativitas Kecendekiaan",
        order: 5,
    },
    {
        id: CATEGORY_GROUP_IDS.groupF,
        title: "Pengalaman Belajar dari Penguatan Kapasitas Organisasi Kemahasiswaan",
        order: 6,
    },
    {
        id: CATEGORY_GROUP_IDS.groupG,
        title: "Pengalaman Belajar dari Perolehan Sertifikat Kompetensi dan HKI",
        order: 7,
    },
];

export async function seedCategoryGroup(
    prisma: PrismaClient
): Promise<void> {
    for (const item of categoryGroupData) {
        await prisma.categoryGroup.upsert({
            where: { id: item.id },
            update: {
                title: item.title,
                order: item.order,
            },
            create: item,
        });
    }

    console.log(
        `✓ SeedCategoryGroup: ${categoryGroupData.length} data berhasil di-seed.`
    );
}
