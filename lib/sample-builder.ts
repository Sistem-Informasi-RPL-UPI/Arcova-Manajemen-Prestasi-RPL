import type {
  FormBuilderData,
  GroupOption,
} from "@/component/form-builder";

/**
 * Data CONTOH untuk halaman /form-builder-preview (mengikuti Figma
 * "Form Prestasi - Rata Rata Poin"). Hapus saat data diambil dari backend
 * (tugas #25: "Builder: buat form dari data backend").
 *
 * id sengaja statis (bukan randomUUID) supaya SSR dan client sama.
 */
export const sampleGroups: GroupOption[] = [
  { id: "A", label: "Group A: Pengalaman Belajar dari Program Pembinaan Mahasiswa" },
  { id: "B", label: "Group B: Pengalaman Belajar dan Prestasi dari Kompetisi dan Festival" },
  { id: "C", label: "Group C: Pengalaman Belajar dari Kegiatan Pelatihan atau Workshop" },
  { id: "D", label: "Group D: Pengalaman Belajar dari Penguatan Kapasitas Organisasi Kemahasiswaan" },
  { id: "E", label: "Group E: Pengalaman Belajar dari Perolehan Sertifikat Kompetensi dan HKI" },
];

const base = {
  placeholder: "",
  options: [],
  columns: [],
  matchTo: "none" as const,
  acceptedFormats: ["PDF"],
  maxSizeMb: 1,
  showInManageTable: false,
  logic: null,
};

export const sampleBuilder: FormBuilderData = {
  title: "Program Kreativitas Mahasiswa (PKM)",
  icon: null, 
  groupId: "A",
  method: "average",
  fields: [
    {
      ...base,
      id: "f-tim",
      type: "dropdown",
      title: "Tim Pemain",
      showInManageTable: true,
      options: [
        { id: "o-individual", label: "Individual", points: 30 },
        { id: "o-beregu", label: "Beregu", points: 50 },
      ],
    },
    {
      ...base,
      id: "f-nama",
      type: "text",
      title: "Nama Kegiatan Kompetensi",
      placeholder: "Nama kegiatan kompetensi (cth. Hackaton)",
      showInManageTable: true,
    },
    {
      ...base,
      id: "f-anggota",
      type: "table",
      title: "Anggota Tim Mahasiswa",
      matchTo: "mahasiswa",
      logic: { sourceFieldId: "f-tim", optionId: "o-beregu" },
      columns: [
        { id: "c-nama", name: "Nama Lengkap", type: "Auto-Fill Readonly" },
        { id: "c-nim", name: "NIM", type: "String" },
        { id: "c-posisi", name: "Posisi", type: "String" },
      ],
    },
    {
      ...base,
      id: "f-dosen",
      type: "table",
      title: "Dosen Pembimbing",
      matchTo: "dosen",
      columns: [
        { id: "c-dosen-nama", name: "Nama Lengkap", type: "Auto-Fill Readonly" },
        { id: "c-nip", name: "NIP", type: "String" },
      ],
    },
    {
      ...base,
      id: "f-bukti",
      type: "upload",
      title: "Bukti Perolehan Juara",
    },
  ],

  // Matriks mengikuti Tabel 22 pedoman (kolom: Tidak Relevan / Kurang Relevan / Relevan).
  // Catatan koreksi: provinsi = 4 / 7 / 10 (di Figma tertulis 4 / 5 / 7).
  matrix: {
    rowVariable: "Lingkup Kepanitiaan",
    columnVariable: "Relevansi Bidang Ilmu",
    variableOptions: ["Lingkup Kepanitiaan", "Relevansi Bidang Ilmu"],
    columns: [
      { id: "m-tidak", label: "Tidak Relevan" },
      { id: "m-kurang", label: "Kurang Relevan" },
      { id: "m-relevan", label: "Relevan" },
    ],
    rows: [
      { id: "r-org", label: "Kegiatan keorganisasian mahasiswa" },
      { id: "r-fak", label: "Kegiatan tingkat fakultas dan organisasi" },
      { id: "r-kab", label: "Kegiatan tingkat kabupaten / kota" },
      { id: "r-prov", label: "Kegiatan tingkat provinsi" },
      { id: "r-nas", label: "Kegiatan tingkat nasional" },
      { id: "r-int", label: "Kegiatan tingkat internasional" },
    ],
    values: {
      "r-org": { "m-tidak": 1, "m-kurang": 2, "m-relevan": 3 },
      "r-fak": { "m-tidak": 2, "m-kurang": 3, "m-relevan": 5 },
      "r-kab": { "m-tidak": 3, "m-kurang": 5, "m-relevan": 7 },
      "r-prov": { "m-tidak": 4, "m-kurang": 7, "m-relevan": 10 },
      "r-nas": { "m-tidak": 7, "m-kurang": 10, "m-relevan": 15 },
      "r-int": { "m-tidak": 10, "m-kurang": 15, "m-relevan": 20 },
    },
  },
};
