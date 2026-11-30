
export type FieldType =
  | "text"
  | "date"
  | "select"
  | "textarea"
  | "file";

export interface FormFieldConfig {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  required?: boolean;
  options?: string[];
}

export interface FormSectionConfig {
  title: string;
  description?: string;
  fields: FormFieldConfig[];
}

export const formConfigurations: Record<
  number,
  {
    title: string;
    notice: string;
    sections: FormSectionConfig[];
  }
> = {
  // KATEGORI 1: SERTIFIKASI
  1: {
    title: "Pengalaman Belajar dari Kompetensi",
    notice:
      "Hanya diisi oleh ketua kelompok atau peserta individual. Pastikan seluruh berkas bukti diunggah dengan jelas.",
    sections: [
      {
        title: "Informasi Kegiatan",
        fields: [
          {
            name: "namaKegiatan",
            label: "Nama Kegiatan Kompetensi",
            type: "text",
            placeholder: "Contoh: GEMASTIK XVIII Divisi RPL",
            required: true,
          },
          {
            name: "penyelenggara",
            label: "Penyelenggara",
            type: "text",
            placeholder: "Contoh: BPTI Kemendikbudristek",
            required: true,
          },
          {
            name: "tim",
            label: "Tim Pemain",
            type: "select",
            options: ["Individual", "Beregu"],
            required: true,
          },
          {
            name: "tanggal",
            label: "Tanggal Pelaksanaan",
            type: "date",
          },
        ],
      },
      {
        title: "Kriteria Penilaian",
        fields: [
          {
            name: "durasi",
            label: "Durasi Waktu (DW)",
            type: "select",
            options: ["<3 Bulan (50)", "3-6 Bulan (70)", ">6 Bulan (100)"],
          },
          {
            name: "level",
            label: "Level Event (LE)",
            type: "select",
            options: ["Nasional (40)", "Internasional (80)", "Regional (20)"],
          },
          {
            name: "prestasi",
            label: "Prestasi / Luaran (LP)",
            type: "select",
            options: ["Juara III (80)", "Juara II (100)", "Juara I (120)", "Peserta (40)"],
          },
          {
            name: "kategori",
            label: "Kategori Event (KE)",
            type: "select",
            options: ["Multi-event khusus (70)", "Kompetisi umum (50)"],
          },
          {
            name: "relevansi",
            label: "Relevansi Bidang Ilmu (RI)",
            type: "select",
            options: ["Sangat Relevan (80)", "Relevan (50)", "Kurang Relevan (20)"],
          },
          {
            name: "iku",
            label: "Kontribusi IKU",
            type: "select",
            options: ["Menunjang IKU (100)", "Tidak Menunjang IKU (0)"],
          },
        ],
      },
      {
        title: "Dokumen Pendukung",
        description: "Unggah dokumen pendukung (4 berkas)",
        fields: [
          {
            name: "buktiJuara",
            label: "1. Bukti Perolehan Juara",
            type: "file",
            required: true,
          },
          {
            name: "dokumentasi",
            label: "2. Dokumentasi Keikutsertaan",
            type: "file",
            required: true,
          },
          {
            name: "pengumuman",
            label: "3. Bukti Pengumuman",
            type: "file",
            required: true,
          },
          {
            name: "suratTugas",
            label: "4. Surat Tugas",
            type: "file",
            required: true,
          },
        ],
      },
    ],
  },

  // KATEGORI 2: KEPANITIAAN
  2: {
    title: "Pengalaman Belajar dari Kepanitiaan",
    notice: "Lengkapi informasi kegiatan kepanitiaan dan kontribusi yang dilakukan.",
    sections: [
      {
        title: "Informasi Kegiatan",
        fields: [
          {
            name: "namaKegiatan",
            label: "Nama Kegiatan",
            type: "text",
            placeholder: "Masukkan nama kegiatan",
            required: true,
          },
          {
            name: "instansi",
            label: "Nama Instansi",
            type: "text",
            placeholder: "Masukkan nama instansi",
            required: true,
          },
          {
            name: "peran",
            label: "Jabatan / Peran",
            type: "text",
            placeholder: "Contoh: Ketua Pelaksana",
            required: true,
          },
          {
            name: "periode",
            label: "Periode Kegiatan",
            type: "text",
            placeholder: "Contoh: Januari - Maret 2026",
          },
          {
            name: "deskripsi",
            label: "Deskripsi Kontribusi",
            type: "textarea",
            placeholder: "Jelaskan kontribusi selama kegiatan",
          },
        ],
      },
      {
        title: "Dokumen Pendukung",
        fields: [
          {
            name: "sertifikat",
            label: "Sertifikat / Surat Keterangan",
            type: "file",
            required: true,
          },
          {
            name: "dokumentasi",
            label: "Dokumentasi Kegiatan",
            type: "file",
          },
        ],
      },
    ],
  },

  // KATEGORI 3: ORGANISASI
  3: {
    title: "Jabatan dalam Organisasi",
    notice: "Masukkan informasi jabatan dan pengalaman organisasi yang pernah diikuti.",
    sections: [
      {
        title: "Informasi Organisasi",
        fields: [
          {
            name: "organisasi",
            label: "Nama Organisasi",
            type: "text",
            placeholder: "Masukkan nama organisasi",
            required: true,
          },
          {
            name: "jabatan",
            label: "Jabatan",
            type: "text",
            placeholder: "Contoh: Ketua Divisi",
            required: true,
          },
          {
            name: "tingkat",
            label: "Tingkat Organisasi",
            type: "select",
            options: ["Program Studi", "Fakultas", "Universitas", "Nasional"],
          },
          {
            name: "periode",
            label: "Periode Menjabat",
            type: "text",
            placeholder: "Contoh: 2025 - 2026",
          },
          {
            name: "deskripsi",
            label: "Deskripsi Tanggung Jawab",
            type: "textarea",
            placeholder: "Jelaskan tanggung jawab selama menjabat",
          },
        ],
      },
      {
        title: "Dokumen Pendukung",
        fields: [
          {
            name: "sk",
            label: "SK Kepengurusan",
            type: "file",
            required: true,
          },
          {
            name: "dokumentasi",
            label: "Dokumentasi Kegiatan",
            type: "file",
          },
        ],
      },
    ],
  },

  // KATEGORI 4: WORKSHOP
  4: {
    title: "Pengalaman Belajar dari Pelatihan / Workshop",
    notice: "Masukkan informasi pelatihan atau workshop yang telah diikuti.",
    sections: [
      {
        title: "Informasi Pelatihan",
        fields: [
          {
            name: "namaPelatihan",
            label: "Nama Pelatihan / Workshop",
            type: "text",
            placeholder: "Masukkan nama pelatihan",
            required: true,
          },
          {
            name: "penyelenggara",
            label: "Penyelenggara",
            type: "text",
            placeholder: "Masukkan nama penyelenggara",
            required: true,
          },
          {
            name: "tanggal",
            label: "Tanggal Pelaksanaan",
            type: "date",
          },
          {
            name: "durasi",
            label: "Durasi Pelatihan",
            type: "select",
            options: ["1 Hari", "2-3 Hari", "1 Minggu", "Lebih dari 1 Minggu"],
          },
          {
            name: "deskripsi",
            label: "Deskripsi Pembelajaran",
            type: "textarea",
            placeholder: "Tuliskan pengetahuan atau keterampilan yang diperoleh",
          },
        ],
      },
      {
        title: "Dokumen Pendukung",
        fields: [
          {
            name: "sertifikat",
            label: "Sertifikat Keikutsertaan",
            type: "file",
            required: true,
          },
        ],
      },
    ],
  },

  // KATEGORI 5: KOMPETISI
  5: {
    title: "Pengalaman Belajar dan Prestasi dari Kompetisi",
    notice: "Masukkan informasi kompetisi dan prestasi yang berhasil diperoleh.",
    sections: [
      {
        title: "Informasi Kompetisi",
        fields: [
          {
            name: "namaKompetisi",
            label: "Nama Kompetisi",
            type: "text",
            placeholder: "Masukkan nama kompetisi",
            required: true,
          },
          {
            name: "penyelenggara",
            label: "Penyelenggara",
            type: "text",
            placeholder: "Masukkan nama penyelenggara",
            required: true,
          },
          {
            name: "tingkat",
            label: "Tingkat Kompetisi",
            type: "select",
            options: ["Program Studi", "Fakultas", "Universitas", "Nasional", "Internasional"],
          },
          {
            name: "prestasi",
            label: "Prestasi yang Diperoleh",
            type: "select",
            options: ["Juara I", "Juara II", "Juara III", "Finalis", "Peserta"],
          },
          {
            name: "tanggal",
            label: "Tanggal Pelaksanaan",
            type: "date",
          },
          {
            name: "deskripsi",
            label: "Deskripsi Prestasi",
            type: "textarea",
            placeholder: "Jelaskan pengalaman selama kompetisi",
          },
        ],
      },
      {
        title: "Dokumen Pendukung",
        fields: [
          {
            name: "sertifikat",
            label: "Sertifikat / Piagam Penghargaan",
            type: "file",
            required: true,
          },
          {
            name: "dokumentasi",
            label: "Dokumentasi Kompetisi",
            type: "file",
          },
        ],
      },
    ],
  },
};
