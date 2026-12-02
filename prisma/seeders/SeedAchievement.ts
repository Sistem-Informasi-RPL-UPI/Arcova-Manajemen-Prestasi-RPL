import type { Prisma, PrismaClient } from "@prisma/client";
import { CATEGORY_IDS } from "./SeedCategory";
import { MAHASISWA_IDS } from "./SeedMahasiswaExtend";

/**
 * ============================================================================
 * DATA SEEDER: Achievement (tabel: achievement)
 * ============================================================================
 * Ubah, tambah, atau hapus data pada array `achievementData` di bawah ini.
 * - `categoryId` merujuk ke `CATEGORY_IDS` dari SeedCategory.
 * - `mahasiswaId` merujuk ke `MAHASISWA_IDS` dari SeedMahasiswaExtend.
 * - `identifierMonth` menggunakan format "YYYY-MM" (maksimal 7 karakter).
 */

export const achievementData: Array<{
    id: string;
    categoryId: string;
    mahasiswaId: string;
    poin: number;
    identifierMonth: string;
    data: Prisma.InputJsonValue;
}> = [
    // =========================================================
    // 1. KOMPETISI
    // =========================================================
    {
        id: "40000000-0000-4000-8000-000000000001",
        categoryId: CATEGORY_IDS.kompetisi,
        mahasiswaId: MAHASISWA_IDS.budi,
        poin: 60,
        identifierMonth: "2026-09",
        data: {
            "Tim Pemain": "Individual",
            "Nama Kegiatan Kompetensi": "Kompetisi Web Design Jawa Barat",
            Penyelenggara: "Dinas Pendidikan Provinsi Jawa Barat",
            "Peserta / Mahasiswa": {},
            "Dosen Pembimbing": [{ NIP: "198001012005011001" }],
            "Durasi Waktu": "3-6 Bulan",
            "Level Event": "Provinsi",
            "Prestasi/Luaran": "Juara III",
            "Kategori Event": "Single-event khusus",
            "Relevansi Bidang Ilmu": "Relevan",
            "Kontribusi IKU": "Menunjang IKU",
            "Bukti Perolehan Juara": "/uploads/dummy/achivement.pdf",
            "Dokumentasi Keikutsertaan": "/uploads/dummy/achivement.pdf",
            "Bukti Pengumuman": "/uploads/dummy/achivement.pdf",
            "Surat Tugas": "/uploads/dummy/achivement.pdf",
        },
    },
    {
        id: "40000000-0000-4000-8000-000000000002",
        categoryId: CATEGORY_IDS.kompetisi,
        mahasiswaId: MAHASISWA_IDS.budi,
        poin: 79,
        identifierMonth: "2026-10",
        data: {
            "Tim Pemain": "Beregu",
            "Nama Kegiatan Kompetensi": "Kompetisi Inovasi Teknologi Nasional",
            Penyelenggara: "Kemendikbudristek",
            "Peserta / Mahasiswa": [
                { NIM: "2210001", Posisi: "Ketua" },
                { NIM: "2210002", Posisi: "Anggota" },
                { NIM: "2210003", Posisi: "Anggota" },
            ],
            "Dosen Pembimbing": [{ NIP: "198505152010121002" }],
            "Durasi Waktu": ">6 Bulan",
            "Level Event": "Nasional",
            "Prestasi/Luaran": "Juara I",
            "Kategori Event": "Multi-event umum",
            "Relevansi Bidang Ilmu": "Sangat Relevan",
            "Kontribusi IKU": "Menunjang IKU",
            "Bukti Perolehan Juara": "/uploads/dummy/achivement.pdf",
            "Dokumentasi Keikutsertaan": "/uploads/dummy/achivement.pdf",
            "Bukti Pengumuman": "/uploads/dummy/achivement.pdf",
            "Surat Tugas": "/uploads/dummy/achivement.pdf",
        },
    },
    {
        id: "40000000-0000-4000-8000-000000000003",
        categoryId: CATEGORY_IDS.kompetisi,
        mahasiswaId: MAHASISWA_IDS.siti,
        poin: 40,
        identifierMonth: "2026-11",
        data: {
            "Tim Pemain": "Individual",
            "Nama Kegiatan Kompetensi": "Lomba Karya Tulis Ilmiah Kota Bandung",
            Penyelenggara: "Pemerintah Kota Bandung",
            "Peserta / Mahasiswa": {},
            "Dosen Pembimbing": [{ NIP: "197908082003121003" }],
            "Durasi Waktu": "<3 Bulan",
            "Level Event": "Kabupaten/Kota",
            "Prestasi/Luaran": "Lolos Babak Kualifikasi",
            "Kategori Event": "Single-event umum",
            "Relevansi Bidang Ilmu": "Kurang Relevan",
            "Kontribusi IKU": "Tidak menunjang IKU",
            "Bukti Perolehan Juara": "/uploads/dummy/achivement.pdf",
            "Dokumentasi Keikutsertaan": "/uploads/dummy/achivement.pdf",
            "Bukti Pengumuman": "/uploads/dummy/achivement.pdf",
            "Surat Tugas": "/uploads/dummy/achivement.pdf",
        },
    },

    // =========================================================
    // 2. SERTIFIKAT KOMPETENSI
    // =========================================================
    {
        id: "40000000-0000-4000-8000-000000000004",
        categoryId: CATEGORY_IDS.sertifikatKompetensi,
        mahasiswaId: MAHASISWA_IDS.budi,
        poin: 32,
        identifierMonth: "2026-09",
        data: {
            "Nama Sertifikat": "Certified Cloud Practitioner",
            "Nama Lembaga": "BNSP",
            "Kategori Peserta": "Perorangan",
            "Tanggal Sertifikasi": "2026-09-15",
            "Level Event": "Nasional",
            "Relevansi Bidang Ilmu": "Sangat Relevan",
            "Kontribusi IKU": "Menunjang IKU",
            "Peserta / Mahasiswa": {},
            "Dosen Pembimbing": [{ NIP: "198001012005011001" }],
            "File Sertifikat": "/uploads/dummy/achivement.pdf",
            "Portofolio Pengakuan Pengalaman Belajar":
                "/uploads/dummy/achivement.pdf",
        },
    },
    {
        id: "40000000-0000-4000-8000-000000000005",
        categoryId: CATEGORY_IDS.sertifikatKompetensi,
        mahasiswaId: MAHASISWA_IDS.budi,
        poin: 37,
        identifierMonth: "2026-10",
        data: {
            "Nama Sertifikat": "Google Data Analytics Professional Certificate",
            "Nama Lembaga": "Google Career Certificates",
            "Kategori Peserta": "Beregu / Tim",
            "Tanggal Sertifikasi": "2026-10-20",
            "Level Event": "Internasional",
            "Relevansi Bidang Ilmu": "Relevan",
            "Kontribusi IKU": "Menunjang IKU",
            "Peserta / Mahasiswa": [
                { NIM: "2210001", Posisi: "Ketua" },
                { NIM: "2210002", Posisi: "Anggota" },
            ],
            "Dosen Pembimbing": [{ NIP: "198505152010121002" }],
            "File Sertifikat": "/uploads/dummy/achivement.pdf",
            "Portofolio Pengakuan Pengalaman Belajar":
                "/uploads/dummy/achivement.pdf",
        },
    },
    {
        id: "40000000-0000-4000-8000-000000000006",
        categoryId: CATEGORY_IDS.sertifikatKompetensi,
        mahasiswaId: MAHASISWA_IDS.siti,
        poin: 18,
        identifierMonth: "2026-11",
        data: {
            "Nama Sertifikat": "Junior Web Developer",
            "Nama Lembaga": "LSP Informatika",
            "Kategori Peserta": "Perorangan",
            "Tanggal Sertifikasi": "2026-11-05",
            "Level Event": "Nasional",
            "Relevansi Bidang Ilmu": "Kurang Relevan",
            "Kontribusi IKU": "Tidak menunjang IKU",
            "Peserta / Mahasiswa": {},
            "Dosen Pembimbing": [{ NIP: "197908082003121003" }],
            "File Sertifikat": "/uploads/dummy/achivement.pdf",
            "Portofolio Pengakuan Pengalaman Belajar":
                "/uploads/dummy/achivement.pdf",
        },
    },

    // =========================================================
    // 3. KEPANITIAAN
    // =========================================================
    {
        id: "40000000-0000-4000-8000-000000000007",
        categoryId: CATEGORY_IDS.kepanitiaan,
        mahasiswaId: MAHASISWA_IDS.budi,
        poin: 3,
        identifierMonth: "2026-09",
        data: {
            "Kategori Peserta": "Perorangan",
            "Nama Kepanitiaan": "Panitia Seminar Teknologi Informasi",
            "Nama Penyelenggara": "Himpunan Mahasiswa Informatika",
            "Lingkup Kepanitiaan":
                "Kegiatan keorganisasian mahasiswa (semua level) dan program studi",
            "Relevansi Bidang Ilmu": "Relevan",
            "Peserta / Mahasiswa": {},
            "Dosen Pembimbing": [{ NIP: "198001012005011001" }],
            "Surat Tugas Kepanitiaan / Sertifikat + Foto Kegiatan":
                "/uploads/dummy/achivement.pdf",
        },
    },
    {
        id: "40000000-0000-4000-8000-000000000008",
        categoryId: CATEGORY_IDS.kepanitiaan,
        mahasiswaId: MAHASISWA_IDS.budi,
        poin: 5,
        identifierMonth: "2026-10",
        data: {
            "Kategori Peserta": "Beregu/Tim",
            "Nama Kepanitiaan": "Panitia Jabar Digital Innovation Week",
            "Nama Penyelenggara":
                "Dinas Komunikasi dan Informatika Provinsi Jawa Barat",
            "Lingkup Kepanitiaan": "Kegiatan tingkat provinsi",
            "Relevansi Bidang Ilmu": "Kurang Relevan",
            "Peserta / Mahasiswa": [
                { NIM: "2210001", Posisi: "Ketua" },
                { NIM: "2210002", Posisi: "Anggota" },
                { NIM: "2210003", Posisi: "Anggota" },
            ],
            "Dosen Pembimbing": [{ NIP: "198505152010121002" }],
            "Surat Tugas Kepanitiaan / Sertifikat + Foto Kegiatan":
                "/uploads/dummy/achivement.pdf",
        },
    },
    {
        id: "40000000-0000-4000-8000-000000000009",
        categoryId: CATEGORY_IDS.kepanitiaan,
        mahasiswaId: MAHASISWA_IDS.siti,
        poin: 15,
        identifierMonth: "2026-11",
        data: {
            "Kategori Peserta": "Perorangan",
            "Nama Kepanitiaan": "Panitia Konferensi Mahasiswa Nasional",
            "Nama Penyelenggara": "Kemendikbudristek",
            "Lingkup Kepanitiaan": "Kegiatan tingkat nasional",
            "Relevansi Bidang Ilmu": "Relevan",
            "Peserta / Mahasiswa": {},
            "Dosen Pembimbing": [{ NIP: "197908082003121003" }],
            "Surat Tugas Kepanitiaan / Sertifikat + Foto Kegiatan":
                "/uploads/dummy/achivement.pdf",
        },
    },

    // =========================================================
    // 4. PELATIHAN / WORKSHOP
    // =========================================================
    {
        id: "40000000-0000-4000-8000-000000000010",
        categoryId: CATEGORY_IDS.pelatihanWorkshop,
        mahasiswaId: MAHASISWA_IDS.budi,
        poin: 33,
        identifierMonth: "2026-09",
        data: {
            "Nama Pelatihan / Workshop": "Workshop Dasar Machine Learning",
            "Durasi Waktu": "16 - 24 jam",
            "Level Kegiatan": "Universitas / Provinsi",
            "Relevansi Bidang Ilmu": "Relevan",
            "Bukti Hasil Karya": "/uploads/dummy/achivement.pdf",
            "Dokumentasi Keikutsertaan": "/uploads/dummy/achivement.pdf",
        },
    },
    {
        id: "40000000-0000-4000-8000-000000000011",
        categoryId: CATEGORY_IDS.pelatihanWorkshop,
        mahasiswaId: MAHASISWA_IDS.budi,
        poin: 47,
        identifierMonth: "2026-10",
        data: {
            "Nama Pelatihan / Workshop":
                "Pelatihan Cloud Computing Tingkat Internasional",
            "Durasi Waktu": "> 40 jam",
            "Level Kegiatan": "Internasional",
            "Relevansi Bidang Ilmu": "Kurang Relevan",
            "Bukti Hasil Karya": "/uploads/dummy/achivement.pdf",
            "Dokumentasi Keikutsertaan": "/uploads/dummy/achivement.pdf",
        },
    },
    {
        id: "40000000-0000-4000-8000-000000000012",
        categoryId: CATEGORY_IDS.pelatihanWorkshop,
        mahasiswaId: MAHASISWA_IDS.siti,
        poin: 27,
        identifierMonth: "2026-11",
        data: {
            "Nama Pelatihan / Workshop": "Workshop UI/UX Fakultas Teknik",
            "Durasi Waktu": "10 - 15 jam",
            "Level Kegiatan": "Fakultas / Kabupaten / Kota",
            "Relevansi Bidang Ilmu": "Relevan",
            "Bukti Hasil Karya": "/uploads/dummy/achivement.pdf",
            "Dokumentasi Keikutsertaan": "/uploads/dummy/achivement.pdf",
        },
    },

    // =========================================================
    // 5. JABATAN ORGANISASI
    // =========================================================
    {
        id: "40000000-0000-4000-8000-000000000013",
        categoryId: CATEGORY_IDS.jabatanOrganisasi,
        mahasiswaId: MAHASISWA_IDS.budi,
        poin: 20,
        identifierMonth: "2026-09",
        data: {
            "Jabatan dalam Organisasi": "Ketua",
            "Nama Organisasi": "Himpunan Mahasiswa Informatika",
            "Relevansi Bidang Ilmu": "Relevan",
            "Surat Ketetapan (SK) Kepengurusan":
                "/uploads/dummy/achivement.pdf",
        },
    },
    {
        id: "40000000-0000-4000-8000-000000000014",
        categoryId: CATEGORY_IDS.jabatanOrganisasi,
        mahasiswaId: MAHASISWA_IDS.budi,
        poin: 10,
        identifierMonth: "2026-10",
        data: {
            "Jabatan dalam Organisasi": "Bendahara dan Wakil Bendahara",
            "Nama Organisasi": "Unit Kegiatan Mahasiswa Robotika",
            "Relevansi Bidang Ilmu": "Kurang Relevan",
            "Surat Ketetapan (SK) Kepengurusan":
                "/uploads/dummy/achivement.pdf",
        },
    },
    {
        id: "40000000-0000-4000-8000-000000000015",
        categoryId: CATEGORY_IDS.jabatanOrganisasi,
        mahasiswaId: MAHASISWA_IDS.siti,
        poin: 0,
        identifierMonth: "2026-11",
        data: {
            "Jabatan dalam Organisasi": "Anggota Aktif",
            "Nama Organisasi": "Komunitas Seni dan Budaya Kampus",
            "Relevansi Bidang Ilmu": "Tidak Relevan",
            "Surat Ketetapan (SK) Kepengurusan":
                "/uploads/dummy/achivement.pdf",
        },
    },
];

export async function seedAchievement(
    prisma: PrismaClient
): Promise<void> {
    for (const item of achievementData) {
        await prisma.achievement.upsert({
            where: { id: item.id },
            update: {
                categoryId: item.categoryId,
                mahasiswaId: item.mahasiswaId,
                poin: item.poin,
                identifierMonth: item.identifierMonth,
                data: item.data,
            },
            create: item,
        });
    }

    console.log(
        `✓ SeedAchievement: ${achievementData.length} data berhasil di-seed.`
    );
}
