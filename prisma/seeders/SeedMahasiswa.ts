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
  budi: "10000000-0000-4000-8000-000000000000",
  resti: "10000000-0000-4000-8000-000000000001",
  muhammadIhsan: "10000000-0000-4000-8000-000000000002",
  rasya: "10000000-0000-4000-8000-000000000003",
  tariq: "10000000-0000-4000-8000-000000000004",
  luthfil: "10000000-0000-4000-8000-000000000005",
  adzril: "10000000-0000-4000-8000-000000000006",
  yasir: "10000000-0000-4000-8000-000000000007",
  hafizh: "10000000-0000-4000-8000-000000000008",
  dwiRaysah: "10000000-0000-4000-8000-000000000009",
  niranti: "10000000-0000-4000-8000-000000000010",
  ihsanFathin: "10000000-0000-4000-8000-000000000011",
  ikbal: "10000000-0000-4000-8000-000000000012",
  sandy: "10000000-0000-4000-8000-000000000013",
  mohamadFirdiansyah: "10000000-0000-4000-8000-000000000014",
  ilyassa: "10000000-0000-4000-8000-000000000015",
  najwa: "10000000-0000-4000-8000-000000000016",
  nabila: "10000000-0000-4000-8000-000000000017",
  karina: "10000000-0000-4000-8000-000000000018",
  rifdah: "10000000-0000-4000-8000-000000000019",
  siti: "10000000-0000-4000-8000-000000000020",
  salsabila: "10000000-0000-4000-8000-000000000021",
  mochYussar: "10000000-0000-4000-8000-000000000022",
  natasya: "10000000-0000-4000-8000-000000000023",
  mahesa: "10000000-0000-4000-8000-000000000024",
  ananda: "10000000-0000-4000-8000-000000000025",
  muhamadIlham: "10000000-0000-4000-8000-000000000026",
  raden: "10000000-0000-4000-8000-000000000027",
  raihan: "10000000-0000-4000-8000-000000000028",
  raissa: "10000000-0000-4000-8000-000000000029",
  malyhah: "10000000-0000-4000-8000-000000000030",
  wisnu: "10000000-0000-4000-8000-000000000031",
  zahran: "10000000-0000-4000-8000-000000000032",
  vicky: "10000000-0000-4000-8000-000000000033",
  nawaf: "10000000-0000-4000-8000-000000000034",
  aletha: "10000000-0000-4000-8000-000000000035",
  fathurrachman: "10000000-0000-4000-8000-000000000036",
  harmoni: "10000000-0000-4000-8000-000000000037",
  bintang: "10000000-0000-4000-8000-000000000038",
  ahmadFuad: "10000000-0000-4000-8000-000000000039",
  ikhsan: "10000000-0000-4000-8000-000000000040",
  muhamadIqbal: "10000000-0000-4000-8000-000000000041",
  febriansyah: "10000000-0000-4000-8000-000000000042",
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
    id: MAHASISWA_IDS.resti,
    nim: "2400268",
    full_name: "RESTI FULJANTI",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.muhammadIhsan,
    nim: "2400409",
    full_name: "MUHAMMAD IHSAN ANSORI",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.rasya,
    nim: "2400447",
    full_name: "RASYA FADIL ARFIANO",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.tariq,
    nim: "2400597",
    full_name: "TARIQ AHMAD",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.luthfil,
    nim: "2401208",
    full_name: "LUTHFIL HADI SURYA PANGESTU",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.adzril,
    nim: "2401263",
    full_name: "ADZRIL ILHAM RAMADHAN",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.yasir,
    nim: "2401266",
    full_name: "MUHAMMAD YASIR ROYYAN",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.hafizh,
    nim: "2401286",
    full_name: "HAFIZH ILTIZAM ILHAM",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.dwiRaysah,
    nim: "2401300",
    full_name: "DWI RAYSAH ANANDIFAH KAUTSAR",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.niranti,
    nim: "2401336",
    full_name: "NIRANTI SALMANABILAH",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.ihsanFathin,
    nim: "2401413",
    full_name: "IHSAN FATHIN MOHAMMED",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.ikbal,
    nim: "2401426",
    full_name: "IKBAL MIFTAHUDIN",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.sandy,
    nim: "2401446",
    full_name: "SANDY SAPUTRA",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.mohamadFirdiansyah,
    nim: "2402041",
    full_name: "MOHAMAD FIRDIANSYAH",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.ilyassa,
    nim: "2402741",
    full_name: "ILYASSA PUTRA",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.najwa,
    nim: "2402755",
    full_name: "NAJWA SALSABILA PUTRI",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.nabila,
    nim: "2402807",
    full_name: "NABILA AYLA PUTRI",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.karina,
    nim: "2402838",
    full_name: "KARINA FAUZIA SETIADI",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.rifdah,
    nim: "2402870",
    full_name: "RIFDAH MAHIRAH",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.siti,
    nim: "2402934",
    full_name: "SITI MASDARIAH",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.salsabila,
    nim: "2402950",
    full_name: "SALSABILA RESTU ADRIANI",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.mochYussar,
    nim: "2403195",
    full_name: "MOCH. YUSSAR RIZKY",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.natasya,
    nim: "2403264",
    full_name: "NATASYA RAMADHANI",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.mahesa,
    nim: "2403372",
    full_name: "MAHESA SYAWAL ABDURAHMAN",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.ananda,
    nim: "2403506",
    full_name: "ANANDA ALYA PUTERI MUNGGARAN",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.muhamadIlham,
    nim: "2403513",
    full_name: "MUHAMAD ILHAM AKBAR PORINDO RAHAPUTRA",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.raden,
    nim: "2403657",
    full_name: "RADEN HAMIZAN RIZKY KUSUMA",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.raihan,
    nim: "2403872",
    full_name: "RAIHAN FAUZI RAKHMAN",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.raissa,
    nim: "2404403",
    full_name: "RAISSA FASYA SABILA",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.malyhah,
    nim: "2404449",
    full_name: "MALYHAH AZIZAH",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.wisnu,
    nim: "2404525",
    full_name: "WISNU FIRMANSYAH HANDJOYO",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.zahran,
    nim: "2404754",
    full_name: "ZAHRAN FAIZ SALMAN",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.vicky,
    nim: "2404853",
    full_name: "MUKHAMMAD VICKY",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.nawaf,
    nim: "2405186",
    full_name: "MUHAMMAD NAWAF YAZID IKROMI",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.aletha,
    nim: "2405281",
    full_name: "ALETHA ZOYA FACHIRA",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.fathurrachman,
    nim: "2405943",
    full_name: "FATHURRACHMAN MUHAMMAD DZAKIY",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.harmoni,
    nim: "2406261",
    full_name: "HARMONI NATANAEL SIMATUPANG",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.bintang,
    nim: "2407067",
    full_name: "BINTANG KURNIAWAN",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.ahmadFuad,
    nim: "2407506",
    full_name: "AHMAD FUAD MUBARAK",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.ikhsan,
    nim: "2407833",
    full_name: "IKHSAN NURUL HAQ",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.muhamadIqbal,
    nim: "2408061",
    full_name: "MUHAMAD IQBAL RAMADHAN",
    password: "password123",
    angkatan: "2024",
  },
  {
    id: MAHASISWA_IDS.febriansyah,
    nim: "2408163",
    full_name: "FEBRIANSYAH NUGRAHA",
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
