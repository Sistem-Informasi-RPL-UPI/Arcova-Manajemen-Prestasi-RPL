import type { PrismaClient } from "@prisma/client";

/**
 * ============================================================================
 * DATA SEEDER: CategoryGroup (tabel: category_group)
 * ============================================================================
 * Ubah, tambah, atau hapus data pada array `categoryGroupData` di bawah ini.
 * `order` menentukan urutan tampilan grup kategori (angka lebih kecil tampil lebih dulu).
 */
export const CATEGORY_GROUP_IDS = {
  group1: "20000000-0000-4000-8000-000000000001",
  group2: "20000000-0000-4000-8000-000000000002",
  group3: "20000000-0000-4000-8000-000000000003",
  group4: "20000000-0000-4000-8000-000000000004",
} as const;

export const categoryGroupData = [
  {
    id: CATEGORY_GROUP_IDS.group1,
    title: "Pengalaman Belajar dan Prestasi dari Kompetensi", // Maksimal 100 karakter
    order: 1,
  },
  {
    id: CATEGORY_GROUP_IDS.group2,
    title: "Pengalaman Belajar dari Kegiatan Pelatihan atau Workshop",
    order: 2,
  },
  {
    id: CATEGORY_GROUP_IDS.group3,
    title: "Pengalaman Belajar dari Penguatan Kapasitas Organisasi Kemahasiswaan",
    order: 3,
  },
  {
    id: CATEGORY_GROUP_IDS.group4,
    title: "Pengalaman Belajar dari Perolehan Sertifikat Kompetensi dan HKI",
    order: 4,
  },
];

export async function seedCategoryGroup(prisma: PrismaClient): Promise<void> {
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

  console.log(`✓ SeedCategoryGroup: ${categoryGroupData.length} data berhasil di-seed.`);
}
