import type { ButtonHTMLAttributes } from "react";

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
  | "Enum"
  | "Auto-Fill Readonly";

export interface TableColumn {
  id: string;
  name: string;
  type: TableColumnType;
  /** hanya untuk tipe "Enum": daftar pilihan kolom */
  values?: string[];
}

export interface MatrixRow {
  id: string;
  label: string;
}

export interface MatrixColumn {
  id: string;
  label: string;
}

export type MatrixValues = Record<string, Record<string, number>>;

export type FieldType =
  | "text"
  | "paragraph"
  | "date"
  | "dropdown"
  | "table"
  | "upload";

export type CalcMethod = "average" | "matrix";

export type MatchTo = "none" | "mahasiswa" | "dosen";

export interface FieldLogic {
  sourceFieldId: string;
  optionId: string;
}

export interface BuilderField {
  id: string;
  type: FieldType;
  title: string;
  placeholder: string;
  options: FieldOption[];
  columns: TableColumn[];
  matchTo: MatchTo;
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

export interface FormBuilderData {
  title: string;
  groupId: string;
  method: CalcMethod;
  fields: BuilderField[];
  matrix: MatrixConfig;
  icon: string | null;
}

export interface FieldCommonProps {
  id: string;
  title: string;
  onTitleChange: (value: string) => void;

  type: FieldType;
  onTypeChange: (type: FieldType) => void;

  active?: boolean;
  collapsed?: boolean;
  onActivate?: () => void;

  logicLabel?: string | null;
  onAddLogic?: () => void;
  onRemoveLogic?: () => void;

  showInManageTable?: boolean;
  onShowInManageTableChange?: (value: boolean) => void;

  onDelete?: () => void;

  onMoveUp?: () => void;
  onMoveDown?: () => void;

  dragProps?: Partial<ButtonHTMLAttributes<HTMLButtonElement>>;
  dragRef?: (element: HTMLButtonElement | null) => void;
}
