
import type {
  CategoryFormat,
  AverageCalculation,
  MatrixCalculation,
  CategoryDefinition,
} from "./category";

/**
 * =========================================================
 * 1. KOMPETISI / PERLOMBAAN
 * Metode: AVERAGE
 * Formula: (DW + LE + TP + LP + KE + RI + IKU) / 7
 * =========================================================
 */

export const kompetisiFormat: CategoryFormat = {
  "Tim Pemain": {
    questionType: "dropdown",
    payload: [
      { value: "Individual", poin: 30 },
      { value: "Beregu", poin: 50 },
    ],
  },
  "Nama Kegiatan Kompetensi": {
    questionType: "input_text",
    showInTable: true,
  },
  "Penyelenggara": {
    questionType: "input_text",
  },
  "Peserta/Mahasiswa": {
    questionType: "table_data",
    matchTo: "mahasiswa",
  },
  "Dosen Pembimbing": {
    questionType: "table_data",
    matchTo: "dosen",
  },
  "Durasi Waktu": {
    questionType: "dropdown",
    payload: [
      { value: "Kurang dari 3 bulan", poin: 50 },
      { value: "3–6 bulan", poin: 70 },
      { value: "Lebih dari 6 bulan", poin: 100 },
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
      { value: "Juara IV / Lolos Kualifikasi", poin: 50 },
      { value: "Juara III", poin: 80 },
      { value: "Juara II", poin: 90 },
      { value: "Juara I", poin: 100 },
    ],
  },
  "Kategori Event": {
    questionType: "dropdown",
    payload: [
      { value: "Single Event Khusus", poin: 60 },
      { value: "Single Event Umum", poin: 70 },
      { value: "Multi Event Khusus", poin: 70 },
      { value: "Multi Event Umum", poin: 80 },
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
      { value: "Tidak Menunjang", poin: 30 },
      { value: "Menunjang", poin: 100 },
    ],
  },
  "Bukti Perolehan Juara": {
    questionType: "upload",
  },
  "Dokumentasi Keikutsertaan": {
    questionType: "upload",
  },
  "Bukti Pengumuman": {
    questionType: "upload",
  },
  "Surat Tugas": {
    questionType: "upload",
  },
};

export const kompetisiCalculation: AverageCalculation = {
  formula: "DW + LE + TP + LP + KE + RI + IKU",
  divisor: 7,
  rounding: "CEIL",
};

/**
 * =========================================================
 * 2. PELATIHAN / WORKSHOP
 * Metode: AVERAGE
 * Formula: (DW + LE + RI) / 3
 * =========================================================
 */

export const pelatihanFormat: CategoryFormat = {
  "Nama Pelatihan/Workshop": {
    questionType: "input_text",
    showInTable: true,
  },
  "Durasi Waktu": {
    questionType: "dropdown",
    payload: [
      { value: "10–15 jam", poin: 10 },
      { value: "16–24 jam", poin: 20 },
      { value: "25–32 jam", poin: 30 },
      { value: "33–40 jam", poin: 40 },
      { value: "Lebih dari 40 jam", poin: 50 },
    ],
  },
  "Level Kegiatan": {
    questionType: "dropdown",
    payload: [
      { value: "Fakultas/Kabupaten/Kota", poin: 20 },
      { value: "Universitas/Provinsi", poin: 30 },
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
  "Bukti Hasil Karya": {
    questionType: "upload",
  },
  "Dokumentasi Keikutsertaan": {
    questionType: "upload",
  },
};

export const pelatihanCalculation: AverageCalculation = {
  formula: "DW + LE + RI",
  divisor: 3,
  rounding: "CEIL",
};

/**
 * =========================================================
 * 3. KEPANITIAAN
 * Metode: MATRIX
 * Baris: Lingkup Kepanitiaan
 * Kolom: Relevansi Bidang Ilmu
 * =========================================================
 */

export const kepanitiaanFormat: CategoryFormat = {
  "Kategori Peserta": {
    questionType: "dropdown",
  },
  "Nama Kepanitiaan": {
    questionType: "input_text",
    showInTable: true,
  },
  "Nama Penyelenggara": {
    questionType: "input_text",
  },
  "Lingkup Kepanitiaan": {
    questionType: "dropdown",
    payload: [
      { value: "Ormawa/Program Studi" },
      { value: "Fakultas/Organisasi" },
      { value: "Kabupaten/Kota" },
      { value: "Provinsi" },
      { value: "Nasional" },
      { value: "Internasional" },
    ],
  },
  "Relevansi Bidang Ilmu": {
    questionType: "dropdown",
    payload: [
      { value: "Relevan" },
      { value: "Kurang Relevan" },
      { value: "Tidak Relevan" },
    ],
  },
  "Peserta/Mahasiswa": {
    questionType: "table_data",
    matchTo: "mahasiswa",
  },
  "Dosen Pembimbing": {
    questionType: "table_data",
    matchTo: "dosen",
  },
  "Surat Tugas Kepanitiaan / Sertifikat": {
    questionType: "upload",
  },
  "Foto Kegiatan": {
    questionType: "upload",
  },
};

export const kepanitiaanCalculation: MatrixCalculation = {
  "Ormawa/Program Studi": {
    "Relevan": 3,
    "Kurang Relevan": 2,
    "Tidak Relevan": 1,
  },
  "Fakultas/Organisasi": {
    "Relevan": 5,
    "Kurang Relevan": 3,
    "Tidak Relevan": 2,
  },
  "Kabupaten/Kota": {
    "Relevan": 7,
    "Kurang Relevan": 5,
    "Tidak Relevan": 3,
  },
  "Provinsi": {
    "Relevan": 10,
    "Kurang Relevan": 7,
    "Tidak Relevan": 4,
  },
  "Nasional": {
    "Relevan": 15,
    "Kurang Relevan": 10,
    "Tidak Relevan": 7,
  },
  "Internasional": {
    "Relevan": 20,
    "Kurang Relevan": 15,
    "Tidak Relevan": 10,
  },
};

/**
 * =========================================================
 * 4. JABATAN DALAM ORGANISASI
 * Metode: MATRIX
 * Baris: Jabatan Organisasi
 * Kolom: Relevansi Bidang Ilmu
 * =========================================================
 */

export const organisasiFormat: CategoryFormat = {
  "Jabatan dalam Organisasi": {
    questionType: "dropdown",
    payload: [
      { value: "Ketua" },
      { value: "Wakil Ketua/Ketua-1/Ketua-2/Ketua Bidang" },
      { value: "Sekretaris/Wakil Sekretaris" },
      { value: "Bendahara/Wakil Bendahara" },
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
      { value: "Relevan" },
      { value: "Kurang Relevan" },
      { value: "Tidak Relevan" },
    ],
  },
  "Surat Ketetapan (SK) Kepengurusan": {
    questionType: "upload",
  },
};

export const organisasiCalculation: MatrixCalculation = {
  "Ketua": {
    "Relevan": 20,
    "Kurang Relevan": 15,
    "Tidak Relevan": 10,
  },
  "Wakil Ketua/Ketua-1/Ketua-2/Ketua Bidang": {
    "Relevan": 15,
    "Kurang Relevan": 10,
    "Tidak Relevan": 5,
  },
  "Sekretaris/Wakil Sekretaris": {
    "Relevan": 15,
    "Kurang Relevan": 10,
    "Tidak Relevan": 5,
  },
  "Bendahara/Wakil Bendahara": {
    "Relevan": 15,
    "Kurang Relevan": 10,
    "Tidak Relevan": 5,
  },
  "Anggota Aktif": {
    "Relevan": 10,
    "Kurang Relevan": 5,
    "Tidak Relevan": 0,
  },
};


/**
 * =========================================================
 * 5. SERTIFIKAT KOMPETENSI KERJA
 * Metode: AVERAGE
 * Formula: (LE + RI + IKU) / 3
 * =========================================================
 */

export const sertifikatFormat: CategoryFormat = {
  "Nama Sertifikat": {
    questionType: "input_text",
    showInTable: true,
  },
  "Nama Lembaga": {
    questionType: "input_text",
  },
  "Kategori Peserta": {
    questionType: "dropdown",
    payload: [
      { value: "Individu" },
    ],
  },
  "Tanggal Sertifikasi": {
    questionType: "input_date",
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
      { value: "Tidak Menunjang", poin: 10 },
      { value: "Menunjang", poin: 20 },
    ],
  },
  "Peserta/Mahasiswa": {
    questionType: "table_data",
    matchTo: "mahasiswa",
  },
  "Dosen Pembimbing": {
    questionType: "table_data",
    matchTo: "dosen",
  },
  "File Sertifikat": {
    questionType: "upload",
  },
  "Portofolio Pengakuan Pengalaman Belajar": {
    questionType: "upload",
  },
};

export const sertifikatCalculation: AverageCalculation = {
  formula: "LE + RI + IKU",
  divisor: 3,
};


/**
 * REGISTRY LIMA KATEGORI
 *
 * Satu pintu untuk mengambil konfigurasi kategori.
 * id dan group_id akan ditambahkan dari database.
 */

export const categoryDefinitions = {
  kompetisi: {
    title: "Kompetisi/Perlombaan",
    format: kompetisiFormat,
    calculation_method: "AVERAGE",
    calculation: kompetisiCalculation,
  },

  pelatihan: {
    title: "Pelatihan/Workshop",
    format: pelatihanFormat,
    calculation_method: "AVERAGE",
    calculation: pelatihanCalculation,
  },

  kepanitiaan: {
    title: "Kepanitiaan",
    format: kepanitiaanFormat,
    calculation_method: "MATRIX",
    calculation: kepanitiaanCalculation,
  },

  organisasi: {
    title: "Jabatan dalam Organisasi",
    format: organisasiFormat,
    calculation_method: "MATRIX",
    calculation: organisasiCalculation,
  },

  sertifikat: {
    title: "Sertifikat Kompetensi Kerja",
    format: sertifikatFormat,
    calculation_method: "AVERAGE",
    calculation: sertifikatCalculation,
  },
} satisfies Record<string, CategoryDefinition>;

