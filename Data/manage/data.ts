
export const certificateData = [
  {
    no: "01",
    name: "AWS Certified Cloud Practitioner (CLF-C02)",
    institution: "AWS",
    date: "24 Januari 2026",
    points: 27,
  },
];


// Data kategori lainnya
export const committeeData = [
  {
    no: "01",
    name: "Panitia Seminar Nasional Teknologi",
    institution: "UPI Cibiru",
    role: "Divisi Acara",
    date: "15 Februari 2026",
    points: 18,
  },
];
export const organizationData = [];
export const trainingData = [];
export const competitionData = [];

// Pengelompokan data berdasarkan ID kategori
export const categoryData: Record<number, unknown[]> = {
  1: certificateData,
  2: committeeData,
  3: organizationData,
  4: trainingData,
  5: competitionData,
};

export const categories = [
  {
    id: 1,
    title: "Sertifikasi Kompetensi Kerja",
    icon: "✥",
  },
  {
    id: 2,
    title: "Pengalaman Belajar dari Kepanitiaan",
    icon: "♟",
  },
  {
    id: 3,
    title: "Jabatan dalam Organisasi",
    icon: "♙",
  },
  {
    id: 4,
    title: "Pengalaman Belajar dari Pelatihan / Workshop",
    icon: "▤",
  },
  {
    id: 5,
    title: "Pengalaman Belajar dan Prestasi dari Kompetisi",
    icon: "⚑",
  },
].map((category) => ({
  ...category,
  count: categoryData[category.id].length,
}));

export const categoryTitles: Record<number, string> = {
  1: "Pengalaman Belajar dari Perolehan Sertifikat Kompetensi",
  2: "Pengalaman Belajar dari Kepanitiaan",
  3: "Jabatan dalam Organisasi",
  4: "Pengalaman Belajar dari Pelatihan / Workshop",
  5: "Pengalaman Belajar dan Prestasi dari Kompetisi",
};
