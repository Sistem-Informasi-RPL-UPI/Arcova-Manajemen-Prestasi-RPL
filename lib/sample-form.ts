import type { FieldSchema } from "@/types/form";

/**
 * Skema CONTOH (kategori Kepanitiaan, dari Excalidraw) untuk slicing/preview.
 * Hapus saat skema sudah diambil dari backend.
 */
export const sampleKepanitiaan: FieldSchema[] = [
  {
    key: "kategori_peserta",
    label: "Kategori Peserta",
    type: "dropdown",
    required: true,
    options: [{ value: "Perorangan" }, { value: "Beregu/Tim" }],
  },
  {
    key: "nama_kepanitiaan",
    label: "Nama Kepanitiaan",
    type: "input_text",
    required: true,
    showInTable: true,
    placeholder: "Contoh: Panitia Pelaksana Seminar Nasional RPL 2026",
  },
  {
    key: "penyelenggara",
    label: "Nama Penyelenggara",
    type: "input_text",
    required: true,
    showInTable: true,
  },
  { key: "tanggal_kegiatan", label: "Tanggal Kegiatan", type: "input_date", required: true },
  {
    key: "lingkup",
    label: "Lingkup Kepanitiaan",
    type: "dropdown",
    required: true,
    options: [
      { value: "Kegiatan keorganisasian mahasiswa (semua level) dan program studi" },
      { value: "Kegiatan tingkat fakultas dan organisasi" },
      { value: "Kegiatan tingkat kabupaten/kota" },
      { value: "Kegiatan tingkat provinsi" },
      { value: "Kegiatan tingkat nasional" },
      { value: "Kegiatan tingkat internasional" },
    ],
  },
  {
    key: "relevansi",
    label: "Relevansi Bidang Ilmu",
    type: "dropdown",
    required: true,
    options: [{ value: "Tidak Relevan" }, { value: "Kurang Relevan" }, { value: "Relevan" }],
  },
  {
    key: "peserta",
    label: "Peserta / Mahasiswa",
    type: "table_data",
    matchTo: "mahasiswa",
    showIf: { field: "kategori_peserta", equals: "Beregu/Tim" },
    columns: [
      { key: "nama", label: "Nama Lengkap", kind: "autofill" },
      { key: "nim", label: "NIM", kind: "string" },
      { key: "posisi", label: "Posisi", kind: "enum", options: ["Ketua", "Anggota"] },
    ],
  },
  {
    key: "dosen",
    label: "Dosen Pembimbing",
    type: "table_data",
    matchTo: "dosen",
    helper: "Masukkan NIP dosen pembimbing kegiatan (opsional).",
    columns: [
      { key: "nama", label: "Nama Lengkap", kind: "autofill" },
      { key: "nip", label: "NIP", kind: "string" },
    ],
  },
  {
    key: "bukti",
    label: "Surat Tugas Kepanitiaan / Sertifikat + Foto Kegiatan",
    type: "upload",
    required: true,
    accept: ["application/pdf", "image/jpeg", "image/png"],
    maxSizeMB: 5,
  },
];
