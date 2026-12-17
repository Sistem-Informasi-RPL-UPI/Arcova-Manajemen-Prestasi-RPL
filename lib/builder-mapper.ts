import type { FormBuilderData, GroupOption } from "@/component/form-builder";
import {
  defaultMatrix,
  MATRIX_VARIABLES,
} from "@/component/form-builder/matrix-variables";
import { applyMatchTo } from "@/component/form-builder/utils";
import type {
  BuilderField,
  FieldType,
  MatrixConfig,
  TableColumn,
} from "@/component/form-builder";

/** Bentuk data dari API */
export interface ApiGroup {
  id: string;
  title: string;
  order: number;
}

export interface ApiCategory {
  id: string;
  groupId: string;
  title: string;
  format: Record<string, unknown> | null;
  calculationMethod: "Matrix" | "Average";
  calculation: unknown | null;
  icon: string | null;
}

/** Group dari API -> pilihan dropdown builder */
export function toGroupOptions(groups: ApiGroup[]): GroupOption[] {
  return [...groups]
    .sort((a, b) => a.order - b.order)
    .map((g, i) => ({
      id: g.id,
      label: `Group ${String.fromCharCode(65 + i)}: ${g.title}`,
    }));
}

/** Mode buat baru: builder kosong */
export function emptyBuilder(groupId: string): FormBuilderData {
  return {
    title: "",
    icon: null,
    groupId,
    method: "average",
    fields: [],
    matrix: defaultMatrix(),
  } as FormBuilderData;
}

/* ---------------------------------------------------------------------------
 * KONTRAK DATA
 *
 * Builder menyimpan form sebagai ARRAY (urutan drag, id, logic by id).
 * Form mahasiswa (DynamicForm, hitungPoin, validasiForm, API achievements)
 * membaca format sebagai OBJECT dengan kunci = judul field:
 *   { "Tim Pemain": { questionType, payload, showConditional, ... } }
 * Jadi saat simpan, builder -> format mahasiswa (toPayload), dan saat edit,
 * format mahasiswa -> builder (toBuilder). Judul field = kunci, jadi harus unik.
 * ------------------------------------------------------------------------- */

type StudentField = {
  questionType: "input_text" | "input_date" | "dropdown" | "table_data" | "upload";
  order: number;
  showInTable?: boolean;
  payload?: { value: string; poin?: number }[];
  showConditional?: Record<string, string>;
  matchTo?: "mahasiswa" | "dosen";
  column?: Record<string, { type: string; unique?: boolean; value?: string[] }>;
};

const TYPE_TO_STUDENT: Record<FieldType, StudentField["questionType"]> = {
  text: "input_text",
  date: "input_date",
  paragraph: "input_text", // form mahasiswa belum punya textarea
  dropdown: "dropdown",
  table: "table_data",
  upload: "upload",
};

const COLUMN_TYPE: Record<string, string> = {
  String: "string",
  Number: "number",
  Date: "string", // TableDataField belum punya input tanggal/boolean
  Boolean: "string",
};

/** Validasi sebelum simpan. Mengembalikan pesan error, atau null jika aman. */
export function validateBuilder(data: FormBuilderData): string | null {
  if (!data.title.trim()) return "Judul kategori wajib diisi.";
  if (!data.groupId) return "Group wajib dipilih.";
  const seen = new Set<string>();
  for (const [i, f] of data.fields.entries()) {
    const t = f.title.trim();
    if (!t) return `Pertanyaan nomor ${i + 1} belum punya judul.`;
    if (seen.has(t)) return `Judul "${t}" dipakai dua kali. Judul field harus unik.`;
    seen.add(t);
    if (f.type === "table") {
      const bad = f.columns.find(
        (c) => c.type === "Enum" && !(c.values ?? []).some((v) => v.trim())
      );
      if (bad) return `Kolom "${bad.name}" di tabel "${t}" bertipe Enum tapi belum punya pilihan.`;
    }
    if (f.type === "dropdown") {
      if (f.options.length === 0) return `Dropdown "${t}" belum punya pilihan.`;
      if (f.options.some((o) => !o.label.trim())) return `Dropdown "${t}" punya pilihan kosong.`;
    }
  }

  // Cek yang sama dengan mesin poin di form mahasiswa (lib/form/points.ts),
  // supaya kategori yang tidak bisa dihitung ditolak sejak admin menyimpan.
  const dropdowns = data.fields.filter((f) => f.type === "dropdown");
  const labels = (f: BuilderField) => f.options.map((o) => o.label.trim());
  const covers = (f: BuilderField, need: string[]) => need.every((n) => labels(f).includes(n));

  if (data.method === "average") {
    if (!dropdowns.some((f) => f.options.some((o) => (o.points ?? 0) > 0))) {
      return "Metode Rata-rata butuh minimal satu dropdown dengan poin lebih dari 0.";
    }
  } else {
    const rows = data.matrix.rows.map((r) => r.label);
    const cols = data.matrix.columns.map((c) => c.label);
    if (rows.length === 0 || cols.length === 0) return "Tabel matriks belum punya baris atau kolom.";
    const rowField = dropdowns.find((f) => covers(f, rows));
    const colField = dropdowns.find((f) => f !== rowField && covers(f, cols));
    if (!rowField) return `Buat dropdown yang pilihannya sama dengan baris matriks (${data.matrix.rowVariable || "baris"}).`;
    if (!colField) return `Buat dropdown yang pilihannya sama dengan kolom matriks (${data.matrix.columnVariable || "kolom"}).`;
  }
  return null;
}

function toStudentField(f: BuilderField, all: BuilderField[], order: number): StudentField {
  const out: StudentField = { questionType: TYPE_TO_STUDENT[f.type], order };
  if (f.showInManageTable) out.showInTable = true;

  if (f.type === "dropdown") {
    out.payload = f.options.map((o) => ({ value: o.label.trim(), poin: o.points ?? 0 }));
  }

  if (f.type === "table") {
    if (f.matchTo !== "none") out.matchTo = f.matchTo;
    out.column = {};
    // Kolom auto-fill (Nama Lengkap) diisi sistem, tidak dikirim ke form mahasiswa.
    for (const c of f.columns) {
      if (c.type === "Auto-Fill Readonly") continue;
      const name = c.name.trim();
      if (c.type === "Enum") {
        const value = (c.values ?? []).map((v) => v.trim()).filter(Boolean);
        out.column[name] = { type: "enum", value };
        continue;
      }
      out.column[name] = {
        type: COLUMN_TYPE[c.type] ?? "string",
        ...(name === "NIM" || name === "NIP" ? { unique: true } : {}),
      };
    }
  }

  if (f.logic) {
    const src = all.find((x) => x.id === f.logic!.sourceFieldId);
    const opt = src?.options.find((o) => o.id === f.logic!.optionId);
    if (src && opt) out.showConditional = { [src.title.trim()]: opt.label.trim() };
  }
  return out;
}

/** Builder -> body POST/PUT (format yang dibaca form mahasiswa). */
export function toPayload(data: FormBuilderData) {
  const format: Record<string, StudentField> = {};
  data.fields.forEach((f, i) => {
    format[f.title.trim()] = toStudentField(f, data.fields, i);
  });

  if (data.method === "matrix") {
    // {baris: {kolom: poin}} memakai LABEL, bukan id.
    const m = data.matrix;
    const calc: Record<string, Record<string, number>> = {};
    for (const r of m.rows) {
      calc[r.label] = {};
      for (const c of m.columns) calc[r.label][c.label] = m.values?.[r.id]?.[c.id] ?? 0;
    }
    return {
      title: data.title.trim(),
      icon: data.icon ?? null,
      format,
      calculationMethod: "Matrix" as const,
      calculation: calc,
    };
  }

  // Average: dropdown yang punya poin ikut dihitung (rata-rata, dibulatkan ke atas).
  const items = data.fields
    .filter((f) => f.type === "dropdown" && f.options.some((o) => (o.points ?? 0) > 0))
    .map((f) => f.title.trim());
  return {
    title: data.title.trim(),
    icon: data.icon ?? null,
    format,
    calculationMethod: "Average" as const,
    calculation: { items },
  };
}

/* ------------------------------ API -> builder ----------------------------- */

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const STUDENT_TO_BUILDER: Record<string, FieldType> = {
  input_text: "text",
  input_date: "date",
  dropdown: "dropdown",
  table_data: "table",
  upload: "upload",
};

function fromStudentField(name: string, d: StudentField, i: number): BuilderField {
  const id = `f-${i}-${slug(name)}`;
  const type = STUDENT_TO_BUILDER[d.questionType] ?? "text";
  const columns: TableColumn[] = Object.entries(d.column ?? {}).map(([cn, cd], ci) => ({
    id: `${id}-c${ci}`,
    name: cn,
    type: cd.type === "number" ? "Number" : cd.type === "enum" ? "Enum" : "String",
    ...(cd.type === "enum" ? { values: cd.value ?? [] } : {}),
  }));
  const matchTo = d.matchTo ?? "none";
  return {
    id,
    type,
    title: name,
    placeholder: "",
    options: (d.payload ?? []).map((o, oi) => ({ id: `${id}-o${oi}`, label: o.value, points: o.poin })),
    columns: type === "table" ? applyMatchTo(columns, matchTo) : [],
    matchTo,
    acceptedFormats: ["PDF"],
    maxSizeMb: 1,
    showInManageTable: !!d.showInTable,
    logic: null, // diisi di toBuilder setelah semua id field ada
  };
}

/** Format mahasiswa -> BuilderField[] (urut `order`; kalau belum ada, urut kunci). */
function fieldsFromFormat(format: Record<string, StudentField>): BuilderField[] {
  const entries = Object.entries(format).filter(([, d]) => d && typeof d.questionType === "string");
  entries.sort(([, a], [, b]) => (a.order ?? 1e9) - (b.order ?? 1e9));
  const fields = entries.map(([name, d], i) => fromStudentField(name, d, i));

  entries.forEach(([, d], i) => {
    const cond = Object.entries(d.showConditional ?? {})[0];
    if (!cond) return;
    const src = fields.find((f) => f.title === cond[0]);
    const opt = src?.options.find((o) => o.label === cond[1]);
    if (src && opt) fields[i].logic = { sourceFieldId: src.id, optionId: opt.id };
  });
  return fields;
}

/** {baris:{kolom:poin}} -> MatrixConfig. Variabel dikenali bila pilihannya sama dengan MATRIX_VARIABLES. */
function matrixFromCalc(calc: Record<string, Record<string, number>>): MatrixConfig {
  const rowLabels = Object.keys(calc);
  const colLabels = [...new Set(Object.values(calc).flatMap((r) => Object.keys(r)))];
  const find = (labels: string[]) =>
    MATRIX_VARIABLES.find((v) => v.options.length === labels.length && labels.every((l) => v.options.includes(l)))?.name ?? "";
  const rowVariable = find(rowLabels);
  const columnVariable = find(colLabels);
  const rows = rowLabels.map((label, i) => ({ id: `${slug(rowVariable || "baris")}-${i}`, label }));
  const columns = colLabels.map((label, i) => ({ id: `${slug(columnVariable || "kolom")}-${i}`, label }));
  const values: MatrixConfig["values"] = {};
  rows.forEach((r) => {
    values[r.id] = {};
    columns.forEach((c) => (values[r.id][c.id] = calc[r.label]?.[c.label] ?? 0));
  });
  return { rowVariable, columnVariable, variableOptions: MATRIX_VARIABLES.map((v) => v.name), rows, columns, values };
}

/** API -> builder (dipakai saat halaman edit dibuka). */
export function toBuilder(c: ApiCategory): FormBuilderData {
  const raw = (c.format ?? {}) as Record<string, StudentField>;
  const calc = c.calculation as Record<string, Record<string, number>> | null;
  // Kategori baru dari halaman manage prestasi berisi Matrix + calculation null.
  // Selama matriksnya belum pernah diisi, buka builder dalam mode Rata-rata.
  const hasMatrix = c.calculationMethod === "Matrix" && !!calc && Object.keys(calc).length > 0;

  return {
    title: c.title,
    icon: c.icon ?? null,
    groupId: c.groupId,
    method: hasMatrix ? "matrix" : "average",
    fields: fieldsFromFormat(raw),
    matrix: hasMatrix ? matrixFromCalc(calc!) : defaultMatrix(),
  };
}