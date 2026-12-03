import assert from "node:assert/strict";
import { kataKunci, validasiDosen, validasiMahasiswa } from "../lib/pengguna/validasi.ts";

const THN = 2026;
const ok = { nim: "2401010002", full_name: "  Siti   Aminah ", angkatan: "2024", password: "password123" };

// --- Mahasiswa baru
{
  const r = validasiMahasiswa(ok, "baru", THN);
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.data.full_name, "Siti Aminah"); // spasi dirapikan
    assert.equal(r.data.password, "password123");
  }
}
assert.ok(!validasiMahasiswa({ ...ok, nim: "12ab" }, "baru", THN).ok);
assert.ok(!validasiMahasiswa({ ...ok, nim: "12345678901" }, "baru", THN).ok); // 11 digit > VarChar(10)
assert.ok(!validasiMahasiswa({ ...ok, full_name: "A" }, "baru", THN).ok);
assert.ok(!validasiMahasiswa({ ...ok, full_name: "x".repeat(101) }, "baru", THN).ok);
assert.ok(!validasiMahasiswa({ ...ok, angkatan: "24" }, "baru", THN).ok);
assert.ok(!validasiMahasiswa({ ...ok, angkatan: "1999" }, "baru", THN).ok);
assert.ok(!validasiMahasiswa({ ...ok, angkatan: "2028" }, "baru", THN).ok);
assert.ok(validasiMahasiswa({ ...ok, angkatan: "2027" }, "baru", THN).ok);

// Kata sandi: wajib saat baru, opsional saat ubah, tapi tetap dicek bila diisi
{
  const r = validasiMahasiswa({ ...ok, password: "" }, "baru", THN);
  assert.ok(!r.ok && r.errors.password);
}
{
  const r = validasiMahasiswa({ ...ok, password: "" }, "ubah", THN);
  assert.ok(r.ok);
  if (r.ok) assert.equal("password" in r.data, false); // tidak ikut diubah
}
assert.ok(!validasiMahasiswa({ ...ok, password: "pendek" }, "ubah", THN).ok);

// Input aneh tidak melempar error
assert.ok(!validasiMahasiswa(null, "baru", THN).ok);
assert.ok(!validasiMahasiswa({ nim: 123, full_name: {}, angkatan: [] }, "baru", THN).ok);

// --- Dosen
assert.ok(validasiDosen({ nip: "198501012010011001", full_name: "Dr. Ahmad Fauzi, M.Kom." }).ok);
assert.ok(!validasiDosen({ nip: "1985010101", full_name: "Budi" }).ok); // 10 digit
assert.ok(!validasiDosen({ nip: "1985010120100110011", full_name: "Budi" }).ok); // 19 digit
assert.ok(!validasiDosen({ nip: "abc", full_name: "Budi" }).ok);
assert.ok(!validasiDosen({ nip: "198501012010011001", full_name: " " }).ok);

// --- Kata kunci pencarian
assert.deepEqual(kataKunci("  budi   santoso "), ["budi", "santoso"]);
assert.deepEqual(kataKunci("100%_pasti"), ["100", "pasti"]); // wildcard dibuang
assert.deepEqual(kataKunci(""), []);
assert.deepEqual(kataKunci(undefined), []);
assert.equal(kataKunci("a b c d e f g").length, 5);
assert.ok(kataKunci("x".repeat(200)).join("").length <= 60);

console.log("pengguna.test.ts: semua pemeriksaan lolos");
