/**
 * Validasi data Mahasiswa dan Dosen untuk fitur admin.
 * Murni TypeScript (tanpa Prisma/Next) supaya mudah diuji: node tests/pengguna.test.ts
 */

export const NIM_REGEX = /^\d{7,10}$/;
/** NIP dosen 18 digit (kolom `dosen.nip` = VarChar(18)); sama dengan NIP_REGEX di lib/form/points.ts. */
export const NIP_REGEX = /^\d{18}$/;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 100;

export type Errors = Record<string, string>;
export type Hasil<T> = { ok: true; data: T } | { ok: false; errors: Errors };

export interface MahasiswaInput {
  nim: string;
  full_name: string;
  angkatan: string;
  /** Wajib saat membuat; saat mengubah hanya ada jika admin mengisi (reset sandi). */
  password?: string;
}

export interface DosenInput {
  nip: string;
  full_name: string;
}

function teks(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

/** Rapikan spasi ganda di nama. */
function rapikanNama(v: unknown): string {
  return teks(v).replace(/\s+/g, " ");
}

function cekNama(nama: string, errors: Errors) {
  if (nama.length < 2) errors.full_name = "Nama minimal 2 karakter.";
  else if (nama.length > 100) errors.full_name = "Nama maksimal 100 karakter.";
}

export function validasiMahasiswa(
  input: unknown,
  mode: "baru" | "ubah",
  tahunSekarang = new Date().getFullYear(),
): Hasil<MahasiswaInput> {
  const b = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const errors: Errors = {};

  const nim = teks(b.nim);
  const full_name = rapikanNama(b.full_name);
  const angkatan = teks(b.angkatan);
  const password = typeof b.password === "string" ? b.password : "";

  if (!NIM_REGEX.test(nim)) errors.nim = "NIM harus 7 sampai 10 digit angka.";
  cekNama(full_name, errors);

  if (!/^\d{4}$/.test(angkatan)) errors.angkatan = "Angkatan harus 4 digit, contoh 2024.";
  else if (Number(angkatan) < 2000 || Number(angkatan) > tahunSekarang + 1) {
    errors.angkatan = `Angkatan harus antara 2000 dan ${tahunSekarang + 1}.`;
  }

  if (mode === "baru" && password === "") {
    errors.password = "Kata sandi wajib diisi.";
  } else if (password !== "" && (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX)) {
    errors.password = `Kata sandi ${PASSWORD_MIN} sampai ${PASSWORD_MAX} karakter.`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: { nim, full_name, angkatan, ...(password ? { password } : {}) } };
}

export function validasiDosen(input: unknown): Hasil<DosenInput> {
  const b = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const errors: Errors = {};

  const nip = teks(b.nip);
  const full_name = rapikanNama(b.full_name);

  if (!NIP_REGEX.test(nip)) errors.nip = "NIP harus 18 digit angka.";
  cekNama(full_name, errors);

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: { nip, full_name } };
}

/**
 * Bersihkan kata kunci pencarian: rapikan spasi, buang karakter wildcard LIKE,
 * batasi panjang. Mengembalikan daftar kata (maks 5) yang semuanya harus cocok.
 */
export function kataKunci(q: unknown): string[] {
  const bersih = (typeof q === "string" ? q : "")
    .replace(/[%_\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
  return bersih ? bersih.split(" ").slice(0, 5) : [];
}
