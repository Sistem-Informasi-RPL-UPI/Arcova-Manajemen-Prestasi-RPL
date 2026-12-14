/**
 * Logika form kategori yang MURNI (tanpa React/Prisma), dipakai di browser (pratinjau poin,
 * validasi) dan di server (validasi + hitung poin yang sah). Server selalu menghitung ulang.
 */

export interface FieldOption {
  value: string;
  poin?: number;
}

export interface TableColumnDef {
  type: string; // "string" | "number" | "enum"
  unique?: boolean;
  value?: string[];
}

export interface FieldDef {
  questionType: string; // input_text | input_date | dropdown | table_data | upload
  payload?: FieldOption[];
  showConditional?: Record<string, string>;
  matchTo?: string; // "mahasiswa" | "dosen"
  column?: Record<string, TableColumnDef>;
  showInTable?: boolean;
}

export type FormFormat = Record<string, FieldDef>;
export type TableRow = Record<string, string>;
/** Nilai satu field. File hanya ada di browser; di server hanya nama field yang dicek. */
export type FieldValue = string | TableRow[] | File | null | undefined;
export type FormValues = Record<string, FieldValue>;

export type CalcMethod = "Average" | "Matrix";
export type AverageCalc = { items: string[] };
export type MatrixCalc = Record<string, Record<string, number>>;

export const MAKS_UKURAN_FILE = 5 * 1024 * 1024; // 5 MB
export const EKSTENSI_FILE = ["pdf", "jpg", "jpeg", "png"];
/** Dosen pembimbing wajib? Masih menunggu keputusan tim (lihat Koreksi Pedoman). */
export const DOSEN_WAJIB = false;

export const NIM_REGEX = /^\d{7,10}$/;
export const NIP_REGEX = /^\d{18,}$/;

/* ---------------------------------------------------------------- visibilitas */

export function isVisible(def: FieldDef, values: FormValues): boolean {
  if (!def.showConditional) return true;
  return Object.entries(def.showConditional).every(([f, v]) => values[f] === v);
}

/** Buang nilai field yang sedang tersembunyi (mis. tabel peserta saat "Individual"). */
export function pruneHidden(format: FormFormat, values: FormValues): FormValues {
  const out: FormValues = {};
  for (const [name, def] of Object.entries(format)) {
    if (isVisible(def, values) && name in values) out[name] = values[name];
  }
  return out;
}

/** Baris tabel yang sama sekali kosong dibuang. */
export function barisTerisi(rows: unknown): TableRow[] {
  if (!Array.isArray(rows)) return [];
  return (rows as TableRow[]).filter((r) => r && Object.values(r).some((v) => String(v ?? "").trim() !== ""));
}

/* -------------------------------------------------------------------- validasi */

/**
 * @param fileNames nama field upload yang sudah berisi file (browser: dari state, server: dari FormData)
 * @returns peta nama field -> pesan kesalahan (kosong jika valid)
 */
export function validasiForm(
  format: FormFormat,
  values: FormValues,
  fileNames: Set<string>,
): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const [name, def] of Object.entries(format)) {
    if (!isVisible(def, values)) continue;
    const v = values[name];

    switch (def.questionType) {
      case "input_text": {
        const t = typeof v === "string" ? v.trim() : "";
        if (!t) errors[name] = "Wajib diisi.";
        else if (t.length > 200) errors[name] = "Maksimal 200 karakter.";
        break;
      }
      case "input_date": {
        const t = typeof v === "string" ? v : "";
        if (!/^\d{4}-\d{2}-\d{2}$/.test(t) || Number.isNaN(Date.parse(t))) errors[name] = "Tanggal tidak valid.";
        break;
      }
      case "dropdown": {
        const t = typeof v === "string" ? v : "";
        if (!t) errors[name] = "Pilih salah satu.";
        else if (!(def.payload ?? []).some((o) => o.value === t)) errors[name] = "Pilihan tidak dikenal.";
        break;
      }
      case "upload": {
        if (!fileNames.has(name)) errors[name] = "File wajib diunggah.";
        break;
      }
      case "table_data": {
        const rows = barisTerisi(v);
        const cols = Object.entries(def.column ?? {});
        const wajib = def.matchTo === "dosen" ? DOSEN_WAJIB : true;
        if (wajib && rows.length === 0) {
          errors[name] = "Isi minimal satu baris.";
          break;
        }
        const msg = validasiTabel(rows, cols, def.matchTo);
        if (msg) errors[name] = msg;
        break;
      }
      default:
        break;
    }
  }
  return errors;
}

function validasiTabel(rows: TableRow[], cols: [string, TableColumnDef][], matchTo?: string): string | null {
  for (let i = 0; i < rows.length; i++) {
    for (const [cn, cd] of cols) {
      const val = (rows[i][cn] ?? "").trim();
      if (!val) return `Baris ${i + 1}: kolom ${cn} wajib diisi.`;
      if (cd.type === "enum" && !(cd.value ?? []).includes(val)) return `Baris ${i + 1}: ${cn} tidak valid.`;
      if (cn === "NIM" && !NIM_REGEX.test(val)) return `Baris ${i + 1}: NIM harus 7 sampai 10 digit angka.`;
      if (cn === "NIP" && !NIP_REGEX.test(val)) return `Baris ${i + 1}: NIP harus minimal 18 digit angka.`;
      if (cd.type === "number" && Number.isNaN(Number(val))) return `Baris ${i + 1}: ${cn} harus angka.`;
    }
  }
  for (const [cn, cd] of cols) {
    if (!cd.unique) continue;
    const seen = new Set<string>();
    for (const r of rows) {
      const val = (r[cn] ?? "").trim();
      if (seen.has(val)) return `${cn} ${val} dimasukkan dua kali.`;
      seen.add(val);
    }
  }
  void matchTo;
  return null;
}

/* ------------------------------------------------------------------ hitung poin */

export type HasilPoin = { ok: true; poin: number } | { ok: false; alasan: string };

function poinOpsi(def: FieldDef | undefined, nilai: FieldValue): number | null {
  if (!def || typeof nilai !== "string") return null;
  const o = (def.payload ?? []).find((p) => p.value === nilai);
  return typeof o?.poin === "number" ? o.poin : null;
}

/**
 * AVERAGE: rata-rata poin pilihan dari field di `calculation.items`, dibulatkan ke atas.
 * MATRIX : poin dari tabel [baris][kolom]. Field baris/kolom ditemukan dari daftar pilihan
 *          dropdown yang cocok dengan kunci tabel (tidak perlu nama field di konfigurasi).
 */
export function hitungPoin(
  method: CalcMethod,
  format: FormFormat,
  calculation: unknown,
  values: FormValues,
): HasilPoin {
  if (method === "Average") {
    const items = (calculation as AverageCalc | null)?.items;
    if (!Array.isArray(items) || items.length === 0) return { ok: false, alasan: "Konfigurasi poin kategori kosong." };
    let jumlah = 0;
    for (const it of items) {
      const p = poinOpsi(format[it], values[it]);
      if (p === null) return { ok: false, alasan: `Poin belum bisa dihitung: "${it}" belum diisi.` };
      jumlah += p;
    }
    return { ok: true, poin: Math.ceil(jumlah / items.length) };
  }

  const matrix = calculation as MatrixCalc | null;
  if (!matrix || typeof matrix !== "object") return { ok: false, alasan: "Konfigurasi poin kategori kosong." };
  const baris = Object.keys(matrix);
  const kolom = [...new Set(Object.values(matrix).flatMap((r) => Object.keys(r)))];
  const rowField = cariFieldDropdown(format, baris);
  const colField = cariFieldDropdown(format, kolom, rowField);
  if (!rowField || !colField) return { ok: false, alasan: "Field penentu poin tidak ditemukan di format kategori." };
  const r = values[rowField];
  const c = values[colField];
  if (typeof r !== "string" || typeof c !== "string") return { ok: false, alasan: "Poin belum bisa dihitung: data belum lengkap." };
  const p = matrix[r]?.[c];
  if (typeof p !== "number") return { ok: false, alasan: "Kombinasi pilihan tidak ada di tabel poin." };
  return { ok: true, poin: p };
}

/** Dropdown yang daftar pilihannya sama persis (atau mencakup) dengan kunci yang dicari. */
function cariFieldDropdown(format: FormFormat, kunci: string[], kecuali?: string | null): string | null {
  const dropdown = Object.entries(format).filter(([n, d]) => d.questionType === "dropdown" && n !== kecuali);
  const sama = (vals: string[]) => vals.length === kunci.length && kunci.every((k) => vals.includes(k));
  const cakup = (vals: string[]) => kunci.every((k) => vals.includes(k));
  const nilai = ([, d]: [string, FieldDef]) => (d.payload ?? []).map((o) => o.value);
  return (dropdown.find((e) => sama(nilai(e))) ?? dropdown.find((e) => cakup(nilai(e))))?.[0] ?? null;
}

/** Bulan acuan achievement "YYYY-MM": dari field tanggal pertama jika ada, jika tidak bulan sekarang (Jakarta). */
export function bulanAcuan(format: FormFormat, values: FormValues, sekarang: Date): string {
  for (const [n, d] of Object.entries(format)) {
    const v = values[n];
    if (d.questionType === "input_date" && typeof v === "string" && /^\d{4}-\d{2}/.test(v)) return v.slice(0, 7);
  }
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit" })
    .format(sekarang)
    .slice(0, 7);
}
