import type { Prisma, PrismaClient } from "@prisma/client";
import { CATEGORY_IDS } from "./SeedCategory";
import { MAHASISWA_IDS } from "./SeedMahasiswaExtend";
import { mahasiswaData } from "./SeedMahasiswa";

/**
 * ============================================================================
 * DATA SEEDER: Achievement (tabel: achievement)
 * ============================================================================
 * Ubah, tambah, atau hapus data pada array `achievementData` di bawah ini.
 * - `categoryId` merujuk ke `CATEGORY_IDS` dari SeedCategory.
 * - `mahasiswaId` merujuk ke `MAHASISWA_IDS` dari SeedMahasiswaExtend.
 * - `identifierMonth` menggunakan format "YYYY-MM" (maksimal 7 karakter).
 */

export 
const achievementCategories = [
    {
        id: CATEGORY_IDS.kompetisi,
        poin: 40,
        build: (m: (typeof mahasiswaData)[number], i: number) => ({
            "Tim Pemain": i % 2 === 0 ? "Individual" : "Beregu",
            "Nama Kegiatan Kompetensi": [
                "Kompetisi Web Development",
                "Lomba Inovasi Teknologi",
                "UI/UX Design Competition",
                "Hackathon Nasional",
                "Kompetisi Karya Tulis Ilmiah",
                "Software Development Challenge",
            ][i % 6] + ` - ${m.full_name}`,
            Penyelenggara: [
                "Universitas Pendidikan Indonesia",
                "Kemendikbudristek",
                "Dinas Komunikasi dan Informatika",
                "Asosiasi Pendidikan Tinggi Informatika",
                "Komunitas Teknologi Indonesia",
            ][i % 5],
            "Peserta / Mahasiswa":
                i % 2 === 0
                    ? {}
                    : [{ NIM: m.nim, Posisi: "Ketua" }],
            "Dosen Pembimbing": [
                { NIP: [
                    "198001012005011001",
                    "199004222024061001",
                    "197908082003121003",
                ][i % 3] },
            ],
            "Durasi Waktu": ["<3 Bulan", "3-6 Bulan", ">6 Bulan"][i % 3],
            "Level Event": [
                "Kabupaten/Kota",
                "Provinsi",
                "Nasional",
                "Internasional",
            ][i % 4],
            "Prestasi/Luaran": [
                "Juara I",
                "Juara II",
                "Juara III",
                "Finalis",
                "Lolos Babak Kualifikasi",
            ][i % 5],
            "Kategori Event": [
                "Single-event umum",
                "Single-event khusus",
                "Multi-event umum",
            ][i % 3],
            "Relevansi Bidang Ilmu": [
                "Sangat Relevan",
                "Relevan",
                "Kurang Relevan",
            ][i % 3],
            "Kontribusi IKU": i % 3 === 2
                ? "Tidak menunjang IKU"
                : "Menunjang IKU",
            "Bukti Perolehan Juara": "/uploads/dummy/achivement.pdf",
            "Dokumentasi Keikutsertaan": "/uploads/dummy/achivement.pdf",
            "Bukti Pengumuman": "/uploads/dummy/achivement.pdf",
            "Surat Tugas": "/uploads/dummy/achivement.pdf",
        }),
    },
    {
        id: CATEGORY_IDS.sertifikatKompetensi,
        poin: 25,
        build: (m: (typeof mahasiswaData)[number], i: number) => ({
            "Nama Sertifikat": [
                "Junior Web Developer",
                "Cloud Computing Fundamentals",
                "Google Data Analytics",
                "Database Management",
                "Cyber Security Fundamentals",
                "Professional UI/UX Designer",
            ][i % 6],
            "Nama Lembaga": [
                "BNSP",
                "Google Career Certificates",
                "Dicoding Indonesia",
                "Microsoft Learn",
                "LSP Informatika",
                "AWS Academy",
            ][i % 6],
            "Kategori Peserta": i % 2 === 0
                ? "Perorangan"
                : "Beregu / Tim",
            "Tanggal Sertifikasi": `2026-${String((i % 12) + 1).padStart(2, "0")}-${String((i % 27) + 1).padStart(2, "0")}`,
            "Level Event": [
                "Nasional",
                "Internasional",
                "Provinsi",
            ][i % 3],
            "Relevansi Bidang Ilmu": [
                "Sangat Relevan",
                "Relevan",
                "Kurang Relevan",
            ][i % 3],
            "Kontribusi IKU": i % 3 === 2
                ? "Tidak menunjang IKU"
                : "Menunjang IKU",
            "Peserta / Mahasiswa": i % 2 === 0
                ? {}
                : [{ NIM: m.nim, Posisi: "Ketua" }],
            "Dosen Pembimbing": [
                { NIP: [
                    "198001012005011001",
                    "199004222024061001",
                    "197908082003121003",
                ][i % 3] },
            ],
            "File Sertifikat": "/uploads/dummy/achivement.pdf",
            "Portofolio Pengakuan Pengalaman Belajar":
                "/uploads/dummy/achivement.pdf",
        }),
    },
    {
        id: CATEGORY_IDS.kepanitiaan,
        poin: 5,
        build: (m: (typeof mahasiswaData)[number], i: number) => ({
            "Kategori Peserta": i % 2 === 0
                ? "Perorangan"
                : "Beregu/Tim",
            "Nama Kepanitiaan": [
                "Panitia Seminar Teknologi Informasi",
                "Panitia Workshop Pemrograman",
                "Panitia Dies Natalis Kampus",
                "Panitia Kompetisi Teknologi",
                "Panitia Digital Innovation Week",
                "Panitia Pengenalan Kehidupan Kampus",
            ][i % 6] + ` - ${m.full_name}`,
            "Nama Penyelenggara": [
                "Himpunan Mahasiswa Rekayasa Perangkat Lunak",
                "BEM Fakultas Pendidikan Teknologi dan Kejuruan",
                "Universitas Pendidikan Indonesia",
                "RPL Student Club",
                "Program Studi Rekayasa Perangkat Lunak",
            ][i % 5],
            "Lingkup Kepanitiaan": [
                "Kegiatan keorganisasian mahasiswa (semua level) dan program studi",
                "Kegiatan tingkat fakultas",
                "Kegiatan tingkat universitas",
                "Kegiatan tingkat provinsi",
                "Kegiatan tingkat nasional",
            ][i % 5],
            "Relevansi Bidang Ilmu": [
                "Sangat Relevan",
                "Relevan",
                "Kurang Relevan",
            ][i % 3],
            "Peserta / Mahasiswa": i % 2 === 0
                ? {}
                : [{ NIM: m.nim, Posisi: "Ketua" }],
            "Dosen Pembimbing": [
                { NIP: [
                    "198001012005011001",
                    "199004222024061001",
                    "197908082003121003",
                ][i % 3] },
            ],
            "Surat Tugas Kepanitiaan / Sertifikat + Foto Kegiatan":
                "/uploads/dummy/achivement.pdf",
        }),
    },
    {
        id: CATEGORY_IDS.pelatihanWorkshop,
        poin: 30,
        build: (m: (typeof mahasiswaData)[number], i: number) => ({
            "Nama Pelatihan / Workshop": [
                "Workshop Dasar Machine Learning",
                "Pelatihan Cloud Computing",
                "Workshop UI/UX Design",
                "Pelatihan Fullstack Web Development",
                "Workshop Cyber Security",
                "Pelatihan Data Science",
                "Workshop Mobile Application Development",
            ][i % 7] + ` - ${m.full_name}`,
            "Durasi Waktu": [
                "< 8 jam",
                "10 - 15 jam",
                "16 - 24 jam",
                "25 - 40 jam",
                "> 40 jam",
            ][i % 5],
            "Level Kegiatan": [
                "Program Studi",
                "Fakultas / Kabupaten / Kota",
                "Universitas / Provinsi",
                "Nasional",
                "Internasional",
            ][i % 5],
            "Relevansi Bidang Ilmu": [
                "Sangat Relevan",
                "Relevan",
                "Kurang Relevan",
            ][i % 3],
            "Bukti Hasil Karya": "/uploads/dummy/achivement.pdf",
            "Dokumentasi Keikutsertaan": "/uploads/dummy/achivement.pdf",
        }),
    },
    {
        id: CATEGORY_IDS.jabatanOrganisasi,
        poin: 15,
        build: (m: (typeof mahasiswaData)[number], i: number) => ({
            "Jabatan dalam Organisasi": [
                "Ketua",
                "Wakil Ketua",
                "Sekretaris",
                "Bendahara",
                "Koordinator Divisi",
                "Anggota Aktif",
                "Kepala Divisi",
            ][i % 7],
            "Nama Organisasi": [
                "Himpunan Mahasiswa Rekayasa Perangkat Lunak",
                "RPL Student Club",
                "Badan Eksekutif Mahasiswa",
                "Unit Kegiatan Mahasiswa Robotika",
                "Komunitas Teknologi Informasi",
                "Organisasi Mahasiswa Fakultas",
            ][i % 6] + ` - ${m.full_name}`,
            "Relevansi Bidang Ilmu": [
                "Sangat Relevan",
                "Relevan",
                "Kurang Relevan",
                "Tidak Relevan",
            ][i % 4],
            "Surat Ketetapan (SK) Kepengurusan":
                "/uploads/dummy/achivement.pdf",
        }),
    },
] satisfies Array<{
    id: string;
    poin: number;
    build: (
        m: (typeof mahasiswaData)[number],
        i: number
    ) => Record<string, unknown>;
}>;

export const achievementData: Array<{
    id: string;
    categoryId: string;
    mahasiswaId: string;
    poin: number;
    identifierMonth: string;
    data: Prisma.InputJsonValue;
}> = mahasiswaData.flatMap((mahasiswa, studentIndex) =>
    achievementCategories.map((category, categoryIndex) => {
        const sequence = studentIndex * achievementCategories.length
            + categoryIndex + 1;

        const month = ((studentIndex + categoryIndex) % 12) + 1;

        return {
            id: `40000000-0000-4000-8000-${String(sequence).padStart(12, "0")}`,
            categoryId: category.id,
            mahasiswaId: mahasiswa.id,
            poin: category.poin + ((studentIndex * 7 + categoryIndex * 3) % 20),
            identifierMonth: `2026-${String(month).padStart(2, "0")}`,
            data: category.build(mahasiswa, studentIndex) as Prisma.InputJsonValue,
        };
    })
);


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
