import { hashMahasiswaPassword } from "@/lib/mahasiswa-auth";
import type { PrismaClient } from "@prisma/client";

/**
 * ============================================================================
 * DATA SEEDER: Mahasiswa (tabel: mahasiswa)
 * ============================================================================
 * Ubah, tambah, atau hapus data pada array `mahasiswaData` di bawah ini.
 * - `id`: UUID tetap agar seeder bersifat idempoten dan mudah direferensikan
 *   oleh `SeedMahasiswaExtend` maupun `SeedAchievement`.
 * - `nim`: Maksimal 10 karakter (unique), diawali dengan "24" (angkatan 2024).
 * - `full_name`: Maksimal 100 karakter.
 * - `password`: Password dummy untuk keperluan development/testing.
 * - `angkatan`: Maksimal 4 karakter (contoh: "2024").
 */
export const MAHASISWA_IDS = {
  budi: "10000000-0000-4000-8000-000000000001",
  siti: "10000000-0000-4000-8000-000000000002",
  andi: "10000000-0000-4000-8000-000000000003",
  dewi: "10000000-0000-4000-8000-000000000004",
  rizky: "10000000-0000-4000-8000-000000000005",
  putri: "10000000-0000-4000-8000-000000000006",
  fajar: "10000000-0000-4000-8000-000000000007",
  nadia: "10000000-0000-4000-8000-000000000008",
  dimas: "10000000-0000-4000-8000-000000000009",
  aulia: "10000000-0000-4000-8000-000000000010",
} as const;

export const mahasiswaData = [
  {
    id: MAHASISWA_IDS.budi,
    nim: "2201010001",
    full_name: "Budi Santoso",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.siti,
    nim: "2401010002",
    full_name: "Siti Aminah",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.andi,
    nim: "2401010003",
    full_name: "Andi Wijaya",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.dewi,
    nim: "2401010004",
    full_name: "Dewi Lestari",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.rizky,
    nim: "2401010005",
    full_name: "Rizky Pratama",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.putri,
    nim: "2401010006",
    full_name: "Putri Maharani",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.fajar,
    nim: "2401010007",
    full_name: "Fajar Nugroho",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.nadia,
    nim: "2401010008",
    full_name: "Nadia Kusuma",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.dimas,
    nim: "2401010009",
    full_name: "Dimas Saputra",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.aulia,
    nim: "2401010010",
    full_name: "Aulia Rahmawati",
    password: "password123",
    angkatan: "2024",
  },
];

export async function seedMahasiswa(prisma: PrismaClient): Promise<void> {
  for (const item of mahasiswaData) {
    const hashedPassword = hashMahasiswaPassword(item.password);

    await prisma.mahasiswa.upsert({
      where: { id: item.id },
      update: {
        nim: item.nim,
        full_name: item.full_name,
        password: hashedPassword,
        angkatan: item.angkatan,
      },
      create: {
        ...item,
        password: hashedPassword,
      },
    });
  }

  console.log(`✓ SeedMahasiswa: ${mahasiswaData.length} data berhasil di-seed.`);
}
