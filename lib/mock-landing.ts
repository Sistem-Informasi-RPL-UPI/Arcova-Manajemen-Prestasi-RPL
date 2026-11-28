import type { Lomba, TopStudent } from "@/types/landing";

/**
 * DATA CONTOH untuk slicing. Hapus file ini saat API Landing sudah terhubung.
 * Nama dan NIM di sini fiktif.
 */
export const mockTop10: TopStudent[] = [
  { rank: 1, nim: "2109001", name: "Rizky Ramadhan", angkatan: 2021, totalPoin: 145, jumlahPortofolio: 8 },
  { rank: 2, nim: "2209002", name: "Aliya Putri Maharani", angkatan: 2022, totalPoin: 132, jumlahPortofolio: 6 },
  { rank: 3, nim: "2109003", name: "Fajar Nugraha", angkatan: 2021, totalPoin: 118, jumlahPortofolio: 5 },
  { rank: 4, nim: "2209004", name: "Dimas Arya Pratama", angkatan: 2022, totalPoin: 98, jumlahPortofolio: 5 },
  { rank: 5, nim: "2109005", name: "Sarah Az-Zahra", angkatan: 2021, totalPoin: 92, jumlahPortofolio: 4 },
  { rank: 6, nim: "2309006", name: "Hafidz Abdullah", angkatan: 2023, totalPoin: 85, jumlahPortofolio: 4 },
  { rank: 7, nim: "2209007", name: "Nadhira Putri Salsabila", angkatan: 2022, totalPoin: 79, jumlahPortofolio: 4 },
  { rank: 8, nim: "2309008", name: "Kevin Sanjaya", angkatan: 2023, totalPoin: 74, jumlahPortofolio: 3 },
  { rank: 9, nim: "2209009", name: "Siti Nurhaliza", angkatan: 2022, totalPoin: 68, jumlahPortofolio: 3 },
  { rank: 10, nim: "2109010", name: "Rifqi Pratama", angkatan: 2021, totalPoin: 65, jumlahPortofolio: 3 },
];

export const mockLomba: Lomba[] = [
  { id: "lomba-1", title: "GEMASTIK XVIII: Pagelaran Mahasiswa Nasional Bidang TIK", tanggal: "2026-11-15", link: "#" },
  { id: "lomba-2", title: "Lomba Desain Poster: Pagelaran Mahasiswa Nasional Bidang TIK", tanggal: "2026-11-23", link: "#" },
  { id: "lomba-3", title: "Lomba Poster: Pagelaran Mahasiswa Nasional Bidang TIK", tanggal: "2026-11-15", link: "#" },
];
