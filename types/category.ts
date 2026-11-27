
/**
 * CATEGORY FORMAT TYPES
 * Kontrak struktur field formulir dan perhitungan poin kategori.
 */

/* =========================================================
 * 1. FIELD FORM
 * =========================================================
 */

export type QuestionType =
  | "input_text"
  | "input_date"
  | "dropdown"
  | "table_data"
  | "upload";

export interface FieldOption {
  value: string;
  poin?: number;
}

export type ShowConditional = Record<string, string>;

export type TableColumnType = "string" | "number" | "enum";

export interface TableColumn {
  type: TableColumnType;
  unique?: boolean;
  value?: string[];
}

export interface CategoryField {
  questionType: QuestionType;
  showInTable?: boolean;
  payload?: FieldOption[];
  show_conditional?: ShowConditional;
  matchTo?: "mahasiswa" | "dosen";
  column?: Record<string, TableColumn>;
}

export type CategoryFormat = Record<string, CategoryField>;

/* =========================================================
 * 2. CALCULATION
 * =========================================================
 */

export type CalculationMethod = "AVERAGE" | "MATRIX";

export interface AverageCalculation {
  formula: string;
  divisor: number;
  rounding?: "CEIL";
}

export type MatrixCalculation = Record<
  string,
  Record<string, number>
>;

/* =========================================================
 * 3. CATEGORY DATA
 * =========================================================
 */

interface CategoryBase {
  id: string;
  group_id: string;
  title: string;
  format: CategoryFormat;
}

export interface AverageCategory extends CategoryBase {
  calculation_method: "AVERAGE";
  calculation: AverageCalculation;
}

export interface MatrixCategory extends CategoryBase {
  calculation_method: "MATRIX";
  calculation: MatrixCalculation;
}

/**
 * Union kategori berdasarkan metode perhitungan.
 */
export type Category = AverageCategory | MatrixCategory;

/**
 * Template konfigurasi sebelum kategori disimpan ke database.
 * id dan group_id akan ditambahkan ketika data disimpan.
 */
export type CategoryDefinition =
  | Omit<AverageCategory, "id" | "group_id">
  | Omit<MatrixCategory, "id" | "group_id">;
