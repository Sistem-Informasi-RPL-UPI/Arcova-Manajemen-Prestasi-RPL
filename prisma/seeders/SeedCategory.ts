import { CalculationMethod, type Prisma, type PrismaClient } from "@prisma/client";
import { CATEGORY_GROUP_IDS } from "./SeedCategoryGroup";

/**
 * ============================================================================
 * DATA SEEDER: Category (tabel: category)
 * ============================================================================
 * Ubah, tambah, atau hapus data pada array `categoryData` di bawah ini.
 * - `groupId` merujuk ke `CATEGORY_GROUP_IDS` dari SeedCategoryGroup.
 * - `calculationMethod` bernilai `CalculationMethod.Matrix` atau `CalculationMethod.Average`.
 * - `format` & `calculation` berbentuk JSON dan dapat disesuaikan dengan kebutuhan form/penilaian.
 */
export const CATEGORY_IDS = {
  lombaNasional: "30000000-0000-4000-8000-000000000001",
  jurnalIlmiah: "30000000-0000-4000-8000-000000000002",
  ketuaOrganisasi: "30000000-0000-4000-8000-000000000003",
} as const;

export const categoryData: Array<{
  id: string;
  groupId: string;
  title: string;
  format: Prisma.InputJsonValue;
  calculationMethod: CalculationMethod;
  calculation: Prisma.InputJsonValue;
}> = [
  {
    id: CATEGORY_IDS.lombaNasional,
    groupId: CATEGORY_GROUP_IDS.group1,
    title: "Lomba Akademik / Non-Akademik",
    format: {
      fields: [
        { name: "nama_lomba", label: "Nama Lomba", type: "text", required: true },
        {
          name: "tingkat",
          label: "Tingkat",
          type: "select",
          options: ["Regional", "Nasional", "Internasional"],
          required: true,
        },
        {
          name: "peringkat",
          label: "Peringkat",
          type: "select",
          options: ["Juara 1", "Juara 2", "Juara 3", "Finalis"],
          required: true,
        },
        { name: "sertifikat", label: "File Sertifikat", type: "file", required: true },
      ],
    },
    calculationMethod: CalculationMethod.Matrix,
    calculation: {
      matrix: {
        Internasional: { "Juara 1": 100, "Juara 2": 85, "Juara 3": 70, Finalis: 40 },
        Nasional: { "Juara 1": 75, "Juara 2": 60, "Juara 3": 50, Finalis: 25 },
        Regional: { "Juara 1": 50, "Juara 2": 40, "Juara 3": 30, Finalis: 15 },
      },
    },
  },
  {
    id: CATEGORY_IDS.jurnalIlmiah,
    groupId: CATEGORY_GROUP_IDS.group2,
    title: "Publikasi Jurnal Ilmiah",
    format: {
      fields: [
        { name: "judul_artikel", label: "Judul Artikel", type: "text", required: true },
        { name: "nama_jurnal", label: "Nama Jurnal", type: "text", required: true },
        {
          name: "indeksasi",
          label: "Indeksasi",
          type: "select",
          options: ["Scopus", "Sinta 1-2", "Sinta 3-6"],
          required: true,
        },
        { name: "nilai_reviewer", label: "Nilai Reviewer", type: "number", required: false },
      ],
    },
    calculationMethod: CalculationMethod.Average,
    calculation: {
      weights: { Scopus: 100, "Sinta 1-2": 75, "Sinta 3-6": 50 },
    },
  },
  {
    id: CATEGORY_IDS.ketuaOrganisasi,
    groupId: CATEGORY_GROUP_IDS.group3,
    title: "Kepengurusan Organisasi Mahasiswa",
    format: {
      fields: [
        { name: "nama_organisasi", label: "Nama Organisasi", type: "text", required: true },
        {
          name: "jabatan",
          label: "Jabatan",
          type: "select",
          options: ["Ketua", "Wakil Ketua", "Sekretaris/Bendahara", "Anggota"],
          required: true,
        },
        { name: "periode", label: "Periode Jabatan", type: "text", required: true },
      ],
    },
    calculationMethod: CalculationMethod.Matrix,
    calculation: {
      matrix: {
        Ketua: 50,
        "Wakil Ketua": 40,
        "Sekretaris/Bendahara": 35,
        Anggota: 20,
      },
    },
  },
];

export async function seedCategory(prisma: PrismaClient): Promise<void> {
  for (const item of categoryData) {
    await prisma.category.upsert({
      where: { id: item.id },
      update: {
        groupId: item.groupId,
        title: item.title,
        format: item.format,
        calculationMethod: item.calculationMethod,
        calculation: item.calculation,
      },
      create: item,
    });
  }

  console.log(`✓ SeedCategory: ${categoryData.length} data berhasil di-seed.`);
}
