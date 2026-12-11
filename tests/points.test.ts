
import assert from "node:assert/strict";
import {
  hitungPoin,
  validasiForm,
  pruneHidden,
  bulanAcuan,
} from "@/lib/form/points";

// =====================================================
// TIPE DATA SEEDER
// =====================================================

type CategorySeed = {
  id: string;
  title: string;
  calculationMethod: Parameters<typeof hitungPoin>[0];
  format: Parameters<typeof hitungPoin>[1];
  calculation: Parameters<typeof hitungPoin>[2];
};

type AchievementSeed = {
  categoryId: string;
  data: Parameters<typeof hitungPoin>[3];
  poin: number;
};

// =====================================================
// PENGUJIAN
// =====================================================

async function main() {
  // =====================================================
  // 1. PEMBANDINGAN HASIL MESIN DENGAN DATA SEEDER
  // =====================================================

  // Pembanding hanya berjalan jika SEED_DIR diisi.
  const ada = !!process.env.SEED_DIR;

  const { categoryData } = ada
    ? ((await import(
        process.env.SEED_DIR + "/SeedCategory.ts"
      )) as { categoryData: CategorySeed[] })
    : { categoryData: [] as CategorySeed[] };

  const { achievementData } = ada
    ? ((await import(
        process.env.SEED_DIR + "/SeedAchievement.ts"
      )) as { achievementData: AchievementSeed[] })
    : { achievementData: [] as AchievementSeed[] };

  let cocok = 0;
  let berbeda = 0;
  let tidakBisaHitung = 0;

  for (const a of achievementData) {
    const cat = categoryData.find((c) => c.id === a.categoryId);

    assert.ok(cat, "Kategori tidak ditemukan: " + a.categoryId);

    const hasil = hitungPoin(
      cat.calculationMethod,
      cat.format,
      cat.calculation,
      a.data,
    );

    if (!hasil.ok) {
      tidakBisaHitung++;
      console.log("TIDAK BISA HITUNG:", cat.title, hasil.alasan);
      continue;
    }

    if (hasil.poin !== a.poin) {
      berbeda++;
      console.log(
        `BEDA ${cat.title} | seeder=${a.poin} mesin=${hasil.poin}`,
      );
    } else {
      cocok++;
    }
  }

  console.log("\n=== HASIL PEMBANDING SEEDER ===");
  console.log(`Cocok: ${cocok}/${achievementData.length}`);
  console.log(`Berbeda: ${berbeda}`);
  console.log(`Tidak bisa dihitung: ${tidakBisaHitung}`);

  // =====================================================
  // 2. PENGUJIAN PERHITUNGAN AVERAGE
  // =====================================================

  const formatAverageTest = {
    Durasi: {
      questionType: "dropdown",
      payload: [
        { value: "10 jam", poin: 10 },
        { value: "20 jam", poin: 20 },
      ],
    },
    Level: {
      questionType: "dropdown",
      payload: [
        { value: "Nasional", poin: 40 },
        { value: "Internasional", poin: 50 },
      ],
    },
  };

  const calculationAverageTest = {
    items: ["Durasi", "Level"],
  };

  // Rata-rata 10 dan 40 = 25.
  const averageTest = hitungPoin(
    "Average",
    formatAverageTest,
    calculationAverageTest,
    {
      Durasi: "10 jam",
      Level: "Nasional",
    },
  );

  assert.deepEqual(averageTest, {
    ok: true,
    poin: 25,
  });

  // Rata-rata 20 dan 40 = 30.
  const averageCeilTest = hitungPoin(
    "Average",
    formatAverageTest,
    calculationAverageTest,
    {
      Durasi: "20 jam",
      Level: "Nasional",
    },
  );

  assert.deepEqual(averageCeilTest, {
    ok: true,
    poin: 30,
  });

  // Menguji data yang belum lengkap.
  const averageMissingTest = hitungPoin(
    "Average",
    formatAverageTest,
    calculationAverageTest,
    {
      Durasi: "10 jam",
    },
  );

  assert.equal(averageMissingTest.ok, false);

  console.log("Tes perhitungan Average lolos.");

  // =====================================================
  // 3. PENGUJIAN PERHITUNGAN MATRIX
  // =====================================================

  const formatMatrixTest = {
    Jabatan: {
      questionType: "dropdown",
      payload: [
        { value: "Ketua" },
        { value: "Anggota Aktif" },
      ],
    },
    Relevansi: {
      questionType: "dropdown",
      payload: [
        { value: "Tidak Relevan" },
        { value: "Relevan" },
      ],
    },
  };

  const calculationMatrixTest = {
    Ketua: {
      "Tidak Relevan": 10,
      Relevan: 20,
    },
    "Anggota Aktif": {
      "Tidak Relevan": 0,
      Relevan: 10,
    },
  };

  // Kombinasi Ketua dan Relevan menghasilkan 20 poin.
  const matrixTest = hitungPoin(
    "Matrix",
    formatMatrixTest,
    calculationMatrixTest,
    {
      Jabatan: "Ketua",
      Relevansi: "Relevan",
    },
  );

  assert.deepEqual(matrixTest, {
    ok: true,
    poin: 20,
  });

  // Menguji kombinasi yang tidak tersedia.
  const matrixTidakValid = hitungPoin(
    "Matrix",
    formatMatrixTest,
    calculationMatrixTest,
    {
      Jabatan: "Ketua",
      Relevansi: "Tidak Ada",
    },
  );

  assert.equal(matrixTidakValid.ok, false);

  // Menguji data Matrix yang belum lengkap.
  const matrixKosong = hitungPoin(
    "Matrix",
    formatMatrixTest,
    calculationMatrixTest,
    {
      Jabatan: "Ketua",
    },
  );

  assert.equal(matrixKosong.ok, false);

  console.log("Tes perhitungan Matrix lolos.");

  // =====================================================
  // 4. PENGUJIAN VALIDASI FORM
  // =====================================================

  // Menggunakan kategori kompetisi dari seeder jika tersedia.
  // Jika tidak, menggunakan kategori tiruan.
  const kompetisi = categoryData[0] ?? {
    format: {
      "Tim Pemain": {
        questionType: "dropdown",
        payload: [
          { value: "Individual", poin: 30 },
          { value: "Beregu", poin: 50 },
        ],
      },
      "Nama Kegiatan Kompetensi": {
        questionType: "input_text",
      },
      "Peserta / Mahasiswa": {
        questionType: "table_data",
        showConditional: {
          "Tim Pemain": "Beregu",
        },
        matchTo: "mahasiswa",
        column: {
          NIM: {
            type: "string",
            unique: true,
          },
          Posisi: {
            type: "enum",
            value: ["Ketua", "Anggota"],
          },
        },
      },
    },
  };

  // Memastikan field wajib tervalidasi.
  const kosong = validasiForm(
    kompetisi.format,
    {},
    new Set(),
  );

  assert.ok(kosong["Nama Kegiatan Kompetensi"]);

  // Tabel peserta tidak wajib ketika pilihan Individual.
  assert.ok(
    !kosong["Peserta / Mahasiswa"],
    "Tabel peserta tersembunyi saat Tim Pemain belum Beregu",
  );

  // Tabel peserta wajib ketika pilihan Beregu.
  const beregu = validasiForm(
    kompetisi.format,
    {
      "Tim Pemain": "Beregu",
    },
    new Set(),
  );

  assert.ok(beregu["Peserta / Mahasiswa"]);

  // Memastikan field tersembunyi dihapus dari data.
  const dataBersih = pruneHidden(
    kompetisi.format,
    {
      "Tim Pemain": "Individual",
      "Peserta / Mahasiswa": [
        { NIM: "1" },
      ],
    },
  );

  assert.deepEqual(
    Object.keys(dataBersih),
    ["Tim Pemain"],
  );

  // Memastikan NIM duplikat ditolak.
  const dup = validasiForm(
    kompetisi.format,
    {
      "Tim Pemain": "Beregu",
      "Peserta / Mahasiswa": [
        { NIM: "2210001", Posisi: "Ketua" },
        { NIM: "2210001", Posisi: "Anggota" },
      ],
    },
    new Set(),
  );

  assert.match(
    dup["Peserta / Mahasiswa"],
    /dua kali/,
  );

  // Memastikan format NIM yang salah ditolak.
  const salahNim = validasiForm(
    kompetisi.format,
    {
      "Tim Pemain": "Beregu",
      "Peserta / Mahasiswa": [
        { NIM: "12", Posisi: "Ketua" },
      ],
    },
    new Set(),
  );

  assert.match(
    salahNim["Peserta / Mahasiswa"],
    /NIM/,
  );

  // Memastikan bulan diambil dari tanggal form.
  assert.equal(
    bulanAcuan(
      {
        t: { questionType: "input_date" },
      },
      {
        t: "2026-03-14",
      },
      new Date(),
    ),
    "2026-03",
  );

  // Memastikan fallback bulan menggunakan zona waktu Jakarta.
  assert.match(
    bulanAcuan(
      {},
      {},
      new Date("2026-11-30T20:00:00Z"),
    ),
    /^2026-12$/,
  );

  console.log("Tes validasi form lolos.");

  // =====================================================
  // 5. RINGKASAN
  // =====================================================

  console.log("\n=== SEMUA PENGUJIAN SELESAI ===");
  console.log("Average: lolos");
  console.log("Matrix: lolos");
  console.log("Validasi form: lolos");
  console.log("Pemeriksaan seeder: lihat hasil pembanding di atas.");
}

// =====================================================
// JALANKAN PENGUJIAN
// =====================================================

main().catch((error: unknown) => {
  console.error("Pengujian gagal:", error);
  process.exitCode = 1;
});
