export interface FieldOption {
  id: string;
  label: string;
  points?: number;
}

export type TableColumnType =
  | "String"
  | "Number"
  | "Date"
  | "Boolean"
  | "Auto-Fill Readonly";

export interface TableColumn {
  id: string;
  name: string;
  type: TableColumnType;
}

export interface MatrixRow {
  id: string;
  label: string;
}

export interface MatrixColumn {
  id: string;
  label: string;
}

/** values[rowId][columnId] = poin */
export type MatrixValues = Record<string, Record<string, number>>;

/* ------------------------------------------------------------------ */
/* Model builder                                                       */
/* ------------------------------------------------------------------ */

export type FieldType = "text" | "paragraph" | "dropdown" | "table" | "upload";

/** "average" = Rata-rata Poin Indikator, "matrix" = Tabel Matriks */
export type CalcMethod = "average" | "matrix";

export type MatchTo = "none" | "mahasiswa" | "dosen";

/** Field hanya tampil jika field sumber (dropdown) bernilai optionId. */
export interface FieldLogic {
  sourceFieldId: string;
  optionId: string;
}

export interface BuilderField {
  id: string;
  type: FieldType;
  title: string;
  /** teks petunjuk (type text / paragraph) */
  placeholder: string;
  /** type dropdown */
  options: FieldOption[];
  /** type table */
  columns: TableColumn[];
  matchTo: MatchTo;
  /** type upload */
  acceptedFormats: string[];
  maxSizeMb: number;
  showInManageTable: boolean;
  logic: FieldLogic | null;
}

export interface MatrixConfig {
  rowVariable: string;
  columnVariable: string;
  variableOptions: string[];
  rows: MatrixRow[];
  columns: MatrixColumn[];
  values: MatrixValues;
}

export interface GroupOption {
  id: string;
  label: string;
}

/** Seluruh state builder (dipakai untuk initial data & onSave). */
export interface FormBuilderData {
  title: string;
  groupId: string;
  method: CalcMethod;
  fields: BuilderField[];
  matrix: MatrixConfig;
}

/** Props yang sama untuk semua komponen field (agar FormBuilder ringkas). */
export interface FieldCommonProps {
  id: string;
  title: string;
  onTitleChange: (value: string) => void;
  type: FieldType;
  onTypeChange: (type: FieldType) => void;

  /** kartu sedang dipilih (aksen biru di kiri) */
  active?: boolean;
  /** tampilan ringkas (state "Collapse" di Figma) */
  collapsed?: boolean;
  onActivate?: () => void;

  /** teks kondisi, mis. "[Tim Pemain] == [Beregu]" */
  logicLabel?: string | null;
  onAddLogic?: () => void;
  onRemoveLogic?: () => void;

  showInManageTable?: boolean;
  onShowInManageTableChange?: (value: boolean) => void;
  onDelete?: () => void;

  onMoveUp?: () => void;
  onMoveDown?: () => void;
}
