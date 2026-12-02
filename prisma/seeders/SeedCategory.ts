import {
    CalculationMethod,
    type Prisma,
    type PrismaClient,
} from "@prisma/client";

import { CATEGORY_GROUP_IDS } from "./SeedCategoryGroup";

/**
 * DATA SEEDER: Category (tabel: category)
 */

export const CATEGORY_IDS = {
    // A. Program Pembinaan Mahasiswa
    pkm: "30000000-0000-4000-8000-000000000001",
    p2mw: "30000000-0000-4000-8000-000000000002",
    ppkOrmawa: "30000000-0000-4000-8000-000000000003",
    programSemester: "30000000-0000-4000-8000-000000000004",
    programWaktu: "30000000-0000-4000-8000-000000000005",

    // B. Kompetisi
    kompetisi: "30000000-0000-4000-8000-000000000006",

    // C. Festival
    festival: "30000000-0000-4000-8000-000000000007",

    // D. Pelatihan / Workshop
    pelatihanWorkshop: "30000000-0000-4000-8000-000000000008",

    // E. Kreativitas Kecendekiaan
    asistensiDosen: "30000000-0000-4000-8000-000000000009",
    kepeloporanAkademik: "30000000-0000-4000-8000-000000000010",

    // F. Organisasi Kemahasiswaan
    jabatanOrganisasi: "30000000-0000-4000-8000-000000000011",
    kepanitiaan: "30000000-0000-4000-8000-000000000012",

    // G. Sertifikat Kompetensi dan HKI
    sertifikatKompetensi: "30000000-0000-4000-8000-000000000013",
    hki: "30000000-0000-4000-8000-000000000014",
} as const;

export const categoryData: Array<{
    id: string;
    groupId: string;
    title: string;
    format: Prisma.InputJsonValue;
    calculationMethod: CalculationMethod;
    calculation: Prisma.InputJsonValue;
}> = [
    // A. Pengalaman Belajar dari Program Pembinaan Mahasiswa
    {
        id: CATEGORY_IDS.pkm,
        groupId: CATEGORY_GROUP_IDS.groupA,
        title: "Program Kreativitas Mahasiswa (PKM)",
        format: {},
        calculationMethod: CalculationMethod.Average,
        calculation: { items: [] },
    },
    {
        id: CATEGORY_IDS.p2mw,
        groupId: CATEGORY_GROUP_IDS.groupA,
        title: "Program Pembinaan Mahasiswa Wirausaha (P2MW)",
        format: {},
        calculationMethod: CalculationMethod.Average,
        calculation: { items: [] },
    },
    {
        id: CATEGORY_IDS.ppkOrmawa,
        groupId: CATEGORY_GROUP_IDS.groupA,
        title: "Program Penguatan Kapasitas Organisasi Kemahasiswaan (PPK Ormawa)",
        format: {},
        calculationMethod: CalculationMethod.Average,
        calculation: { items: [] },
    },
    {
        id: CATEGORY_IDS.programSemester,
        groupId: CATEGORY_GROUP_IDS.groupA,
        title: "Pengalaman Belajar dari Suatu Program yang didasarkan pada Proses Kegiatan Selama 1 (satu) semester",
        format: {},
        calculationMethod: CalculationMethod.Average,
        calculation: { items: [] },
    },
    {
        id: CATEGORY_IDS.programWaktu,
        groupId: CATEGORY_GROUP_IDS.groupA,
        title: "Pengalaman Belajar dari Suatu Program yang didasarkan pada Durasi Waktu",
        format: {},
        calculationMethod: CalculationMethod.Average,
        calculation: { items: [] },
    },

    // B. Pengalaman Belajar dan Prestasi dari Kompetisi
    {
        id: CATEGORY_IDS.kompetisi,
        groupId: CATEGORY_GROUP_IDS.groupB,
        title: "Pengalaman Belajar dan Prestasi dari Kompetisi",
        format: {},
        calculationMethod: CalculationMethod.Average,
        calculation: { items: [] },
    },

    // C. Pengalaman Belajar dan Prestasi dari Festival
    {
        id: CATEGORY_IDS.festival,
        groupId: CATEGORY_GROUP_IDS.groupC,
        title: "Pengalaman Belajar dan Prestasi dari Festival",
        format: {},
        calculationMethod: CalculationMethod.Average,
        calculation: { items: [] },
    },

    // D. Pengalaman Belajar dari Kegiatan Pelatihan atau Workshop
    {
        id: CATEGORY_IDS.pelatihanWorkshop,
        groupId: CATEGORY_GROUP_IDS.groupD,
        title: "Pengalaman Belajar dari Kegiatan Pelatihan atau Workshop",
        format: {},
        calculationMethod: CalculationMethod.Average,
        calculation: { items: [] },
    },

    // E. Pengalaman Belajar dari Kreativitas Kecendekiaan
    {
        id: CATEGORY_IDS.asistensiDosen,
        groupId: CATEGORY_GROUP_IDS.groupE,
        title: "Kegiatan Asistensi Bersama Dosen",
        format: {},
        calculationMethod: CalculationMethod.Average,
        calculation: { items: [] },
    },
    {
        id: CATEGORY_IDS.kepeloporanAkademik,
        groupId: CATEGORY_GROUP_IDS.groupE,
        title: "Kepeloporan dalam bidang Akademik",
        format: {},
        calculationMethod: CalculationMethod.Average,
        calculation: { items: [] },
    },

    // F. Pengalaman Belajar dari Penguatan Kapasitas Organisasi Kemahasiswaan
    {
        id: CATEGORY_IDS.jabatanOrganisasi,
        groupId: CATEGORY_GROUP_IDS.groupF,
        title: "Jabatan dalam Organisasi",
        format: {},
        calculationMethod: CalculationMethod.Average,
        calculation: { items: [] },
    },
    {
        id: CATEGORY_IDS.kepanitiaan,
        groupId: CATEGORY_GROUP_IDS.groupF,
        title: "Pengalaman Belajar dari Kepanitiaan",
        format: {},
        calculationMethod: CalculationMethod.Average,
        calculation: { items: [] },
    },

    // =========================================================
  // G. PENGALAMAN BELAJAR DARI PEROLEHAN SERTIFIKAT KOMPETENSI DAN HKI
  // =========================================================
  {
      id: CATEGORY_IDS.sertifikatKompetensi,
      groupId: CATEGORY_GROUP_IDS.groupG,
      title: "Pengalaman Belajar dari Perolehan Sertifikat Kompetensi",
      format: {},
      calculationMethod: CalculationMethod.Average,
      calculation: { items: [] },
  },
  {
      id: CATEGORY_IDS.hki,
      groupId: CATEGORY_GROUP_IDS.groupG,
      title: "Pengalaman Belajar dari Perolehan HKI",
      format: {},
      calculationMethod: CalculationMethod.Average,
      calculation: { items: [] },
  },
];

export async function seedCategory(
    prisma: PrismaClient
): Promise<void> {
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

    console.log(
        `✓ SeedCategory: ${categoryData.length} data berhasil di-seed.`
    );
}
