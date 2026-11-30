import type { FormBuilderData, GroupOption } from "@/component/form-builder";

/** Bentuk data dari API Zoya */
export interface ApiGroup {
  id: string;
  title: string;
  order: number;
}

export interface ApiCategory {
  id: string;
  groupId: string;
  title: string;
  format: { fields?: unknown[] } | null;
  calculationMethod: "Matrix" | "Average";
  calculation: unknown | null;
}

const emptyMatrix: FormBuilderData["matrix"] = {
  rowVariable: "Lingkup Kepanitiaan",
  columnVariable: "Relevansi Bidang Ilmu",
  variableOptions: ["Lingkup Kepanitiaan", "Relevansi Bidang Ilmu"],
  columns: [],
  rows: [],
  values: {},
};

/** Group dari API -> pilihan dropdown builder ("Group A: ...", "Group B: ...") */
export function toGroupOptions(groups: ApiGroup[]): GroupOption[] {
  return [...groups]
    .sort((a, b) => a.order - b.order)
    .map((g, i) => ({
      id: g.id,
      label: `Group ${String.fromCharCode(65 + i)}: ${g.title}`,
    }));
}

/** Field bentuk builder punya id, type, dan title. Bentuk seeder lama tidak punya. */
function isBuilderField(f: unknown): boolean {
  const x = f as Record<string, unknown>;
  return !!x && typeof x.id === "string" && typeof x.type === "string" && typeof x.title === "string";
}

function isMatrix(v: unknown): boolean {
  const x = v as Record<string, unknown> | null;
  return !!x && Array.isArray(x.rows) && Array.isArray(x.columns);
}

/** Mode buat baru: builder kosong */
export function emptyBuilder(groupId: string): FormBuilderData {
  return {
    title: "",
    groupId,
    method: "average",
    fields: [],
    matrix: emptyMatrix,
  } as FormBuilderData;
}

/** API -> builder (dipakai saat halaman dibuka) */
export function toBuilder(c: ApiCategory): FormBuilderData {
  const rawFields = Array.isArray(c.format?.fields) ? c.format!.fields! : [];

  return {
    title: c.title,
    groupId: c.groupId,
    method: c.calculationMethod === "Matrix" ? "matrix" : "average",
    fields: rawFields.filter(isBuilderField),
    matrix: isMatrix(c.calculation) ? c.calculation : emptyMatrix,
  } as FormBuilderData;
}

/** Builder -> body POST/PUT (dipakai nanti di tugas "kirim data ke API") */
export function toPayload(data: FormBuilderData) {
  const isMatrixMethod = data.method === "matrix";
  return {
    title: data.title,
    format: { fields: data.fields },
    calculationMethod: isMatrixMethod ? "Matrix" : "Average",
    calculation: isMatrixMethod ? data.matrix : null,
  };
}