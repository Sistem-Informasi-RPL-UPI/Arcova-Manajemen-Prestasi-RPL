import type {
  BuilderField,
  FieldType,
  MatchTo,
  TableColumn,
} from "./types";

/** randomUUID hanya ada di secure context (https/localhost); beri fallback. */
export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createField(type: FieldType = "text"): BuilderField {
  return {
    id: uid(),
    type,
    title: "",
    placeholder: "",
    options: [],
    columns: [],
    matchTo: "none",
    acceptedFormats: ["PDF"],
    maxSizeMb: 1,
    showInManageTable: false,
    logic: null,
  };
}

/**
 * Kolom "Auto-Fill Readonly" dikelola oleh pengaturan Match to:
 * - none      -> tidak ada kolom auto-fill
 * - mahasiswa -> kolom Nama Lengkap (auto-fill) selalu di paling kiri
 * - dosen
 */
export function applyMatchTo(
  columns: TableColumn[],
  matchTo: MatchTo
): TableColumn[] {
  const manual = columns.filter((c) => c.type !== "Auto-Fill Readonly");
  if (matchTo === "none") return manual;

  const autoFill = columns.find((c) => c.type === "Auto-Fill Readonly") ?? {
    id: uid(),
    name: "Nama Lengkap",
    type: "Auto-Fill Readonly" as const,
  };
  return [autoFill, ...manual];
}

/** Buang logika yang sumbernya sudah dihapus / bukan dropdown / opsinya hilang. */
export function pruneLogic(fields: BuilderField[]): BuilderField[] {
  return fields.map((field) => {
    if (!field.logic) return field;
    const { sourceFieldId, optionId } = field.logic;
    const source = fields.find((f) => f.id === sourceFieldId);
    const valid =
      source?.type === "dropdown" &&
      source.options.some((o) => o.id === optionId);
    return valid ? field : { ...field, logic: null };
  });
}

/** "[Tim Pemain] == [Beregu]" (label selalu mengikuti judul/opsi terbaru). */
export function describeLogic(
  field: BuilderField,
  fields: BuilderField[]
): string | null {
  if (!field.logic) return null;
  const source = fields.find((f) => f.id === field.logic!.sourceFieldId);
  const option = source?.options.find((o) => o.id === field.logic!.optionId);
  if (!source || !option) return null;
  return `[${source.title || "Tanpa judul"}] == [${option.label || "Tanpa label"}]`;
}

export const cn = (...classes: (string | false | null | undefined)[]) =>
  classes.filter(Boolean).join(" ");
