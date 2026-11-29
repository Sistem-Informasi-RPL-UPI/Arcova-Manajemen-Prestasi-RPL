import {
  CalculationMethod,
  type Prisma,
  type PrismaClient,
} from "@prisma/client";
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
  hargaSatuanPengalamanBelajarKompetensi: "30000000-0000-4000-8000-000000000001",
  sertifikatKompetensiKerja: "30000000-0000-4000-8000-000000000002",
  pengakuanBelajarKepanitiaan: "30000000-0000-4000-8000-000000000003",
  kegiatanPelatihanWorkshop: "30000000-0000-4000-8000-000000000004",
  pengakuanJabatanOrganisasi: "30000000-0000-4000-8000-000000000005",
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
    id: CATEGORY_IDS.hargaSatuanPengalamanBelajarKompetensi,
    groupId: CATEGORY_GROUP_IDS.group1,
    title: "Harga Satuan Pengalaman Belajar dari Kompetensi",
    format: {
      "Tim Pemain": {
        questionType: "dropdown",
        showInTable: true,
        payload: [
          { value: "Individual", poin: 30 },
          { value: "Beregu", poin: 50 },
        ],
      },
      "Nama Kegiatan Kompetensi": {
        questionType: "input_text",
        showInTable: true,
      },
      Penyelenggara: {
        questionType: "input_text",
        showInTable: true,
      },
      "Peserta / Mahasiswa": {
        questionType: "table_data",
        showConditional: { "Tim Pemain": "Beregu" },
        matchTo: "mahasiswa",
        column: {
          NIM: { type: "string", unique: true },
          Posisi: { type: "enum", value: ["Ketua", "Anggota"] },
        },
      },
      "Dosen Pembimbing": {
        questionType: "table_data",
        matchTo: "dosen",
        column: {
          NIP: { type: "string", unique: true },
        },
      },
      "Durasi Waktu": {
        questionType: "dropdown",
        payload: [
          { value: "<3 Bulan", poin: 50 },
          { value: "3-6 Bulan", poin: 70 },
          { value: ">6 Bulan", poin: 100 },
        ],
      },
      "Level Event": {
        questionType: "dropdown",
        payload: [
          { value: "Kabupaten/Kota", poin: 20 },
          { value: "Provinsi", poin: 30 },
          { value: "Nasional", poin: 40 },
          { value: "ASEAN", poin: 50 },
          { value: "Asia", poin: 60 },
          { value: "Dunia", poin: 70 },
        ],
      },
      "Prestasi/Luaran": {
        questionType: "dropdown",
        payload: [
          { value: "Lolos Babak Kualifikasi", poin: 50 },
          { value: "Juara IV", poin: 50 },
          { value: "Juara III", poin: 80 },
          { value: "Juara II", poin: 90 },
          { value: "Juara I", poin: 100 },
        ],
      },
      "Kategori Event": {
        questionType: "dropdown",
        payload: [
          { value: "Multi-event umum", poin: 80 },
          { value: "Multi-event khusus", poin: 70 },
          { value: "Single-event umum", poin: 70 },
          { value: "Single-event khusus", poin: 60 },
        ],
      },
      "Relevansi Bidang Ilmu": {
        questionType: "dropdown",
        payload: [
          { value: "Tidak Relevan", poin: 20 },
          { value: "Kurang Relevan", poin: 30 },
          { value: "Relevan", poin: 50 },
          { value: "Sangat Relevan", poin: 80 },
        ],
      },
      "Kontribusi IKU": {
        questionType: "dropdown",
        payload: [
          { value: "Tidak menunjang IKU", poin: 30 },
          { value: "Menunjang IKU", poin: 100 },
        ],
      },
      "Bukti Perolehan Juara": { questionType: "upload" },
      "Dokumentasi Keikutsertaan": { questionType: "upload" },
      "Bukti Pengumuman": { questionType: "upload" },
      "Surat Tugas": { questionType: "upload" },
    },
    calculationMethod: CalculationMethod.Average,
    calculation: {
      items: [
        "Durasi Waktu",
        "Level Event",
        "Tim Pemain",
        "Prestasi/Luaran",
        "Kategori Event",
        "Relevansi Bidang Ilmu",
        "Kontribusi IKU",
      ],
    },
  },
  {
    id: CATEGORY_IDS.sertifikatKompetensiKerja,
    groupId: CATEGORY_GROUP_IDS.group1,
    title: "Sertifikat Kompetensi Kerja",
    format: {
      "Nama Sertifikat": {
        questionType: "input_text",
        showInTable: true,
      },
      "Nama Lembaga": {
        questionType: "input_text",
        showInTable: true,
      },
      "Kategori Peserta": {
        questionType: "dropdown",
        payload: [{ value: "Perorangan" }, { value: "Beregu / Tim" }],
      },
      "Tanggal Sertifikasi": {
        questionType: "input_date",
        showInTable: true,
      },
      "Level Event": {
        questionType: "dropdown",
        payload: [
          { value: "Nasional", poin: 25 },
          { value: "Internasional", poin: 50 },
        ],
      },
      "Relevansi Bidang Ilmu": {
        questionType: "dropdown",
        payload: [
          { value: "Tidak Relevan", poin: 10 },
          { value: "Kurang Relevan", poin: 20 },
          { value: "Relevan", poin: 40 },
          { value: "Sangat Relevan", poin: 50 },
        ],
      },
      "Kontribusi IKU": {
        questionType: "dropdown",
        payload: [
          { value: "Tidak menunjang IKU", poin: 10 },
          { value: "Menunjang IKU", poin: 20 },
        ],
      },
      "Peserta / Mahasiswa": {
        questionType: "table_data",
        showConditional: { "Kategori Peserta": "Beregu / Tim" },
        matchTo: "mahasiswa",
        column: {
          NIM: { type: "string", unique: true },
          Posisi: { type: "enum", value: ["Ketua", "Anggota"] },
        },
      },
      "Dosen Pembimbing": {
        questionType: "table_data",
        matchTo: "dosen",
        column: {
          NIP: { type: "string", unique: true },
        },
      },
      "File Sertifikat": { questionType: "upload" },
      "Portofolio Pengakuan Pengalaman Belajar": { questionType: "upload" },
    },
    calculationMethod: CalculationMethod.Average,
    calculation: {
      items: ["Level Event", "Relevansi Bidang Ilmu", "Kontribusi IKU"],
    },
  },
  {
    id: CATEGORY_IDS.pengakuanBelajarKepanitiaan,
    groupId: CATEGORY_GROUP_IDS.group1,
    title: "Pengakuan Belajar dari Kepanitiaan",
    format: {
      "Kategori Peserta": {
        questionType: "dropdown",
        payload: [{ value: "Perorangan" }, { value: "Beregu/Tim" }],
      },
      "Nama Kepanitiaan": {
        questionType: "input_text",
        showInTable: true,
      },
      "Nama Penyelenggara": {
        questionType: "input_text",
        showInTable: true,
      },
      "Lingkup Kepanitiaan": {
        questionType: "dropdown",
        payload: [
          {
            value:
              "Kegiatan keorganisasian mahasiswa (semua level) dan program studi",
          },
          { value: "Kegiatan tingkat fakultas dan organisasi" },
          { value: "Kegiatan tingkat kabupaten/kota" },
          { value: "Kegiatan tingkat provinsi" },
          { value: "Kegiatan tingkat nasional" },
          { value: "Kegiatan tingkat internasional" },
        ],
      },
      "Relevansi Bidang Ilmu": {
        questionType: "dropdown",
        payload: [
          { value: "Tidak Relevan" },
          { value: "Kurang Relevan" },
          { value: "Relevan" },
        ],
      },
      "Peserta / Mahasiswa": {
        questionType: "table_data",
        showConditional: { "Kategori Peserta": "Beregu/Tim" },
        matchTo: "mahasiswa",
        column: {
          NIM: { type: "string", unique: true },
          Posisi: { type: "enum", value: ["Ketua", "Anggota"] },
        },
      },
      "Dosen Pembimbing": {
        questionType: "table_data",
        matchTo: "dosen",
        column: {
          NIP: { type: "string", unique: true },
        },
      },
      "Surat Tugas Kepanitiaan / Sertifikat + Foto Kegiatan": {
        questionType: "upload",
      },
    },
    calculationMethod: CalculationMethod.Matrix,
    calculation: {
      "Kegiatan keorganisasian mahasiswa (semua level) dan program studi": {
        "Tidak Relevan": 1,
        "Kurang Relevan": 2,
        Relevan: 3,
      },
      "Kegiatan tingkat fakultas dan organisasi": {
        "Tidak Relevan": 2,
        "Kurang Relevan": 3,
        Relevan: 5,
      },
      "Kegiatan tingkat kabupaten/kota": {
        "Tidak Relevan": 3,
        "Kurang Relevan": 5,
        Relevan: 7,
      },
      "Kegiatan tingkat provinsi": {
        "Tidak Relevan": 4,
        "Kurang Relevan": 5,
        Relevan: 7,
      },
      "Kegiatan tingkat nasional": {
        "Tidak Relevan": 7,
        "Kurang Relevan": 10,
        Relevan: 15,
      },
      "Kegiatan tingkat internasional": {
        "Tidak Relevan": 10,
        "Kurang Relevan": 15,
        Relevan: 20,
      },
    },
  },
  {
    id: CATEGORY_IDS.kegiatanPelatihanWorkshop,
    groupId: CATEGORY_GROUP_IDS.group1,
    title: "Kegiatan Pelatihan dan Workshop",
    format: {
      "Nama Pelatihan / Workshop": {
        questionType: "input_text",
        showInTable: true,
      },
      "Durasi Waktu": {
        questionType: "dropdown",
        payload: [
          { value: "10 - 15 jam", poin: 10 },
          { value: "16 - 24 jam", poin: 20 },
          { value: "25 - 32 jam", poin: 30 },
          { value: "33 - 40 jam", poin: 40 },
          { value: "> 40 jam", poin: 50 },
        ],
      },
      "Level Kegiatan": {
        questionType: "dropdown",
        showInTable: true,
        payload: [
          { value: "Fakultas / Kabupaten / Kota", poin: 20 },
          { value: "Universitas / Provinsi", poin: 30 },
          { value: "Nasional", poin: 40 },
          { value: "Internasional", poin: 50 },
        ],
      },
      "Relevansi Bidang Ilmu": {
        questionType: "dropdown",
        payload: [
          { value: "Kurang Relevan", poin: 30 },
          { value: "Relevan", poin: 50 },
        ],
      },
      "Bukti Hasil Karya": { questionType: "upload" },
      "Dokumentasi Keikutsertaan": { questionType: "upload" },
    },
    calculationMethod: CalculationMethod.Average,
    calculation: {
      items: ["Durasi Waktu", "Level Kegiatan", "Relevansi Bidang Ilmu"],
    },
  },
  {
    id: CATEGORY_IDS.pengakuanJabatanOrganisasi,
    groupId: CATEGORY_GROUP_IDS.group1,
    title: "Pengakuan Jabatan dalam Organisasi",
    format: {
      "Jabatan dalam Organisasi": {
        questionType: "dropdown",
        showInTable: true,
        payload: [
          { value: "Ketua" },
          { value: "Wakil Ketua,Ketua-1,Ketua-2,Ketua Bidang" },
          { value: "Sekretaris dan Wakil Sekretaris" },
          { value: "Bendahara dan Wakil Bendahara" },
          { value: "Anggota Aktif" },
        ],
      },
      "Nama Organisasi": {
        questionType: "input_text",
        showInTable: true,
      },
      "Relevansi Bidang Ilmu": {
        questionType: "dropdown",
        payload: [
          { value: "Tidak Relevan" },
          { value: "Kurang Relevan" },
          { value: "Relevan" },
        ],
      },
      "Surat Ketetapan (SK) Kepengurusan": { questionType: "upload" },
    },
    calculationMethod: CalculationMethod.Matrix,
    calculation: {
      Ketua: {
        "Tidak Relevan": 10,
        "Kurang Relevan": 15,
        Relevan: 20,
      },
      "Wakil Ketua,Ketua-1,Ketua-2,Ketua Bidang": {
        "Tidak Relevan": 5,
        "Kurang Relevan": 10,
        Relevan: 15,
      },
      "Sekretaris dan Wakil Sekretaris": {
        "Tidak Relevan": 5,
        "Kurang Relevan": 10,
        Relevan: 15,
      },
      "Bendahara dan Wakil Bendahara": {
        "Tidak Relevan": 5,
        "Kurang Relevan": 10,
        Relevan: 15,
      },
      "Anggota Aktif": {
        "Tidak Relevan": 0,
        "Kurang Relevan": 5,
        Relevan: 10,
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
