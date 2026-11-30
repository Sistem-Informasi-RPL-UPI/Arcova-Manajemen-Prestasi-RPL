import type { DashboardData } from "@/types/dashboard";
import type { TopStudent } from "@/types/landing";

/**
 * Logika agregasi murni (tanpa database) untuk Dashboard dan Top 10.
 * Layer repository bertugas mengambil data mentah dari database,
 * file ini yang menghitungnya. Jadi aman diuji tanpa database.
 */

export const TARGET_POIN = 100;

export interface PrestasiRow {
  poin: number;
  /** Tanggal kegiatan, format "YYYY-MM-DD" (zona Asia/Jakarta). */
  tanggal: string;
  categoryId: string;
}

export interface CategoryInfo {
  id: string;
  nama: string;
  groupId: string;
  groupNama: string;
}

export interface MahasiswaInfo {
  /** ID profil publik (UUID), dipakai di URL. NIM tidak dipakai di URL. */
  profileId?: string;
  nim: string;
  nama: string;
  angkatan: number;
}

export interface RankingSource extends MahasiswaInfo {
  profileId: string;
  totalPoin: number;
  jumlahPortofolio: number;
}

function parseYm(tanggal: string): { tahun: number; bulan: number } | null {
  const m = /^(\d{4})-(\d{2})/.exec(tanggal);
  if (!m) return null;
  const bulan = Number(m[2]);
  if (bulan < 1 || bulan > 12) return null;
  return { tahun: Number(m[1]), bulan };
}

/** Pembulatan persen agar jumlahnya tepat 100 (metode sisa terbesar). */
export function persenTepat100(values: number[]): number[] {
  const total = values.reduce((a, b) => a + b, 0);
  if (total <= 0) return values.map(() => 0);
  const raw = values.map((v) => (v / total) * 100);
  const floor = raw.map(Math.floor);
  let sisa = 100 - floor.reduce((a, b) => a + b, 0);
  const urut = raw
    .map((r, i) => ({ i, frac: r - Math.floor(r) }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i);
  for (const { i } of urut) {
    if (sisa <= 0) break;
    floor[i] += 1;
    sisa -= 1;
  }
  return floor;
}

export function buildDashboard(input: {
  mahasiswa: MahasiswaInfo;
  categories: CategoryInfo[];
  rows: PrestasiRow[];
  /** Tahun grafik tren. Jika kosong, dipakai tahun terbaru dari data. */
  tahun?: number;
  target?: number;
}): DashboardData {
  const { mahasiswa, categories, rows } = input;
  const catMap = new Map(categories.map((c) => [c.id, c]));
  // Baris tanpa kategori yang dikenal diabaikan agar total tetap konsisten dengan rekap.
  const valid = rows.filter((r) => catMap.has(r.categoryId) && Number.isFinite(r.poin));

  const totalPoin = valid.reduce((a, r) => a + r.poin, 0);

  const perCat = new Map<string, { poin: number; kegiatan: number }>();
  for (const r of valid) {
    const cur = perCat.get(r.categoryId) ?? { poin: 0, kegiatan: 0 };
    cur.poin += r.poin;
    cur.kegiatan += 1;
    perCat.set(r.categoryId, cur);
  }

  // Urutan grup mengikuti urutan `categories` (sudah diurut menurut category_group.order).
  // Kode huruf A, B, C, ... sama dengan penomoran grup di SIAK.
  const urutGroup: string[] = [];
  for (const c of categories) if (!urutGroup.includes(c.groupId)) urutGroup.push(c.groupId);
  const kodeGroup = (groupId: string) => String.fromCharCode(65 + urutGroup.indexOf(groupId));

  // Tabel: per KATEGORI (PKM, P2MW, Kompetisi, ...).
  const rekap = categories.map((c) => ({
    categoryId: c.id,
    nama: c.nama,
    groupId: c.groupId,
    groupNama: c.groupNama,
    kodeGroup: kodeGroup(c.groupId),
    poin: perCat.get(c.id)?.poin ?? 0,
    kegiatan: perCat.get(c.id)?.kegiatan ?? 0,
  }));

  // Diagram lingkaran: per GRUP (A, B, C, ... seperti di SIAK), hanya yang punya poin.
  const perGroup = new Map<string, { nama: string; poin: number }>();
  for (const c of categories) {
    const cur = perGroup.get(c.groupId) ?? { nama: c.groupNama, poin: 0 };
    cur.poin += perCat.get(c.id)?.poin ?? 0;
    perGroup.set(c.groupId, cur);
  }
  const groups = urutGroup
    .map((groupId) => ({ groupId, kode: kodeGroup(groupId), nama: perGroup.get(groupId)!.nama, poin: perGroup.get(groupId)!.poin }))
    .filter((g) => g.poin > 0);
  const persen = persenTepat100(groups.map((g) => g.poin));
  const distribusiGroup = groups.map((g, i) => ({ ...g, persen: persen[i] }));

  const tahunData = valid
    .map((r) => parseYm(r.tanggal)?.tahun)
    .filter((t): t is number => t !== undefined);
  const tahun =
    input.tahun ?? (tahunData.length > 0 ? Math.max(...tahunData) : null);

  const perBulan = new Array<number>(12).fill(0);
  if (tahun !== null) {
    for (const r of valid) {
      const ym = parseYm(r.tanggal);
      if (ym && ym.tahun === tahun) perBulan[ym.bulan - 1] += r.poin;
    }
  }
  const tren = perBulan.map((poin, i) => ({ bulan: i + 1, poin }));

  return {
    mahasiswa: {
      nama: mahasiswa.nama,
      nim: mahasiswa.nim,
      angkatan: mahasiswa.angkatan,
      totalPoin,
      targetPoin: input.target ?? TARGET_POIN,
    },
    tahun,
    tren,
    distribusiGroup,
    rekap,
  };
}

/**
 * Peringkat: poin terbesar, lalu jumlah portofolio terbanyak, lalu nama (A-Z).
 * Mahasiswa dengan 0 poin tidak ikut.
 */
export function buildTop10(source: RankingSource[], limit = 10): TopStudent[] {
  return source
    .filter((s) => s.totalPoin > 0)
    .sort(
      (a, b) =>
        b.totalPoin - a.totalPoin ||
        b.jumlahPortofolio - a.jumlahPortofolio ||
        a.nama.localeCompare(b.nama, "id"),
    )
    .slice(0, limit)
    .map((s, i) => ({
      rank: i + 1,
      nim: s.nim,
      name: s.nama,
      angkatan: s.angkatan,
      totalPoin: s.totalPoin,
      jumlahPortofolio: s.jumlahPortofolio,
      profileId: s.profileId,
    }));
}
