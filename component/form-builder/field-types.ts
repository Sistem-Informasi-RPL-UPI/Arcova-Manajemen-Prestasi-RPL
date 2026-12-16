import {
  AlignLeft,
  CalendarDays,
  CircleChevronDown,
  CloudUpload,
  Equal,
  Table,
  type LucideIcon,
} from "lucide-react";
import type { FieldType } from "./types";

export const FIELD_TYPES: {
  type: FieldType;
  label: string;
  icon: LucideIcon;
}[] = [
  { type: "text", label: "Teks Singkat", icon: Equal },
  { type: "paragraph", label: "Teks Panjang", icon: AlignLeft },
  { type: "date", label: "Tanggal", icon: CalendarDays },
  { type: "dropdown", label: "Dropdown", icon: CircleChevronDown },
  { type: "table", label: "Table Data", icon: Table },
  { type: "upload", label: "Upload Berkas / File", icon: CloudUpload },
];

export const FIELD_TYPE_MAP = Object.fromEntries(
  FIELD_TYPES.map((t) => [t.type, t])
) as Record<FieldType, (typeof FIELD_TYPES)[number]>;