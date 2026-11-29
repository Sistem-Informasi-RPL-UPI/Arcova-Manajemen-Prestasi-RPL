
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

export type MatrixValues = Record<
  string,
  Record<string, number>
>;
