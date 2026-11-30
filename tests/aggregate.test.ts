import assert from "node:assert/strict";
import { buildDashboard, buildTop10, persenTepat100 } from "../lib/portfolio/aggregate.ts";
import { angkatanDariNim } from "../lib/portfolio/mappers.ts";

assert.deepEqual(persenTepat100([1, 1, 1]), [34, 33, 33]);
assert.equal(persenTepat100([57, 31, 19]).reduce((a, b) => a + b), 100);
assert.deepEqual(persenTepat100([0, 0]), [0, 0]);
assert.equal(angkatanDariNim("2409812"), 2024);

const cats = [
  { id: "a", nama: "A", groupId: "g1", groupNama: "G1" },
  { id: "b", nama: "B", groupId: "g1", groupNama: "G1" },
  { id: "c", nama: "C", groupId: "g2", groupNama: "G2" },
];
const d = buildDashboard({
  mahasiswa: { nim: "1", nama: "x", angkatan: 2024 },
  categories: cats,
  rows: [
    { poin: 10, tanggal: "2026-01-01", categoryId: "a" },
    { poin: 5, tanggal: "2026-01-01", categoryId: "a" },
    { poin: 20, tanggal: "2026-03-01", categoryId: "c" },
    { poin: 99, tanggal: "2025-03-01", categoryId: "b" },
    { poin: 7, tanggal: "2026-03-01", categoryId: "zzz" }, // kategori tak dikenal: diabaikan
  ],
  tahun: 2026,
});
assert.equal(d.mahasiswa.totalPoin, 134);
assert.equal(d.tren[0].poin, 15);
assert.equal(d.tren[2].poin, 20);
assert.equal(d.tren.length, 12);
assert.equal(d.rekap.length, 3); // semua kategori ikut
assert.equal(d.rekap[1].poin, 99);
assert.deepEqual(d.rekap.map((r) => r.kodeGroup), ["A", "A", "B"]);
assert.deepEqual(d.distribusiGroup.map((g) => g.kode), ["A", "B"]); // urut grup, bukan urut poin
assert.equal(d.distribusiGroup[0].poin, 114); // grup A = a(15) + b(99)
assert.equal(d.distribusiGroup.reduce((a, g) => a + g.persen, 0), 100);
const kosong = buildDashboard({ mahasiswa: { nim: "1", nama: "x", angkatan: 1 }, categories: cats, rows: [] });
assert.equal(kosong.tahun, null);
assert.equal(kosong.distribusiGroup.length, 0);

const top = buildTop10([
  { profileId: "p1", nim: "1", nama: "Budi", angkatan: 22, totalPoin: 50, jumlahPortofolio: 2 },
  { profileId: "p2", nim: "2", nama: "Ani", angkatan: 22, totalPoin: 50, jumlahPortofolio: 2 },
  { profileId: "p3", nim: "3", nama: "Cici", angkatan: 22, totalPoin: 50, jumlahPortofolio: 3 },
  { profileId: "p4", nim: "4", nama: "Nol", angkatan: 22, totalPoin: 0, jumlahPortofolio: 0 },
]);
assert.deepEqual(top.map((t) => t.nim), ["3", "2", "1"]);
assert.equal(top[0].rank, 1);
console.log("semua tes lolos");
