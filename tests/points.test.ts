import assert from "node:assert/strict";
import { hitungPoin, validasiForm, pruneHidden, bulanAcuan } from "../lib/form/points.ts";
// Pembanding dengan data seeder hanya jalan jika SEED_DIR diisi (salinan seeder yang importnya diberi ekstensi .ts).
const ada = !!process.env.SEED_DIR;
const { categoryData } = ada ? await import(process.env.SEED_DIR + "/SeedCategory.ts") : ({ categoryData: [] } as any);
const { achievementData } = ada ? await import(process.env.SEED_DIR + "/SeedAchievement.ts") : ({ achievementData: [] } as any);

// 1) Setiap achievement di seeder harus menghasilkan poin yang sama dengan hasil mesin.
let cocok = 0;
for (const a of achievementData) {
  const cat = categoryData.find((c: any) => c.id === a.categoryId);
  assert.ok(cat, "kategori tidak ditemukan " + a.categoryId);
  const h = hitungPoin(cat.calculationMethod, cat.format, cat.calculation, a.data as any);
  if (!h.ok) { console.log("TIDAK BISA HITUNG:", cat.title, h.alasan); continue; }
  if (h.poin !== a.poin) console.log(`BEDA  ${cat.title} | seeder=${a.poin} mesin=${h.poin}`);
  else cocok++;
}
console.log(`cocok ${cocok}/${achievementData.length}`);

// 2) Validasi dasar (memakai kategori kompetisi tiruan jika seeder tidak dimuat)
const kompetisi = categoryData[0] ?? {
  format: {
    "Tim Pemain": { questionType: "dropdown", payload: [{ value: "Individual", poin: 30 }, { value: "Beregu", poin: 50 }] },
    "Nama Kegiatan Kompetensi": { questionType: "input_text" },
    "Peserta / Mahasiswa": { questionType: "table_data", showConditional: { "Tim Pemain": "Beregu" }, matchTo: "mahasiswa", column: { NIM: { type: "string", unique: true }, Posisi: { type: "enum", value: ["Ketua", "Anggota"] } } },
  },
};
const kosong = validasiForm(kompetisi.format, {}, new Set());
assert.ok(kosong["Nama Kegiatan Kompetensi"]);
assert.ok(!kosong["Peserta / Mahasiswa"], "tabel peserta tersembunyi saat Tim Pemain belum Beregu");
const beregu = validasiForm(kompetisi.format, { "Tim Pemain": "Beregu" }, new Set());
assert.ok(beregu["Peserta / Mahasiswa"]);
assert.deepEqual(Object.keys(pruneHidden(kompetisi.format, { "Tim Pemain": "Individual", "Peserta / Mahasiswa": [{ NIM: "1" }] as any })), ["Tim Pemain"]);
const dup = validasiForm(kompetisi.format, { "Tim Pemain": "Beregu", "Peserta / Mahasiswa": [{ NIM: "2210001", Posisi: "Ketua" }, { NIM: "2210001", Posisi: "Anggota" }] }, new Set());
assert.match(dup["Peserta / Mahasiswa"], /dua kali/);
const salahNim = validasiForm(kompetisi.format, { "Tim Pemain": "Beregu", "Peserta / Mahasiswa": [{ NIM: "12", Posisi: "Ketua" }] }, new Set());
assert.match(salahNim["Peserta / Mahasiswa"], /NIM/);
assert.equal(bulanAcuan({ t: { questionType: "input_date" } }, { t: "2026-03-14" }, new Date()), "2026-03");
assert.match(bulanAcuan({}, {}, new Date("2026-11-30T20:00:00Z")), /^2026-12$/); // 30 Nov 20:00 UTC = 1 Des Jakarta
console.log("tes validasi lolos");
