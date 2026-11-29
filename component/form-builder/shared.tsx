
"use client";

import {
  createContext,
  useContext,
  type ReactNode,
} from "react";

import {
  PlusCircle,
  ChevronDown,
  Heading1,
  AlignLeft,
  List,
  Table2,
  Upload,
  GitBranch,
  Grid3X3,
  Info,
  Trash2,
  GripVertical,
} from "lucide-react";

export type FieldTypeSelection =
  | "title"
  | "short"
  | "long"
  | "dropdown"
  | "table"
  | "upload"
  | "logic"
  | "matrix";

export const FieldTypeChangeContext = createContext<
  ((type: FieldTypeSelection) => void) | null
>(null);

const QUESTION_TYPE_OPTIONS = [
  { value: "title", label: "Judul", Icon: Heading1 },
  { value: "short", label: "Teks Singkat", Icon: AlignLeft },
  { value: "long", label: "Teks Panjang", Icon: AlignLeft },
  { value: "dropdown", label: "Dropdown", Icon: List },
  { value: "table", label: "Tabel Data", Icon: Table2 },
  { value: "upload", label: "Upload Berkas / File", Icon: Upload },
  { value: "logic", label: "Pop-up Logika", Icon: GitBranch },
  { value: "matrix", label: "Tabel Matrix", Icon: Grid3X3 },
] as const;

export const fieldInputClass =
  "w-full rounded-lg border border-transparent bg-[#F2F7FF] px-4 py-3 text-sm !text-[#17213A] placeholder:!text-[#7D8799] outline-none transition focus:border-[#8DCCF1] focus:ring-2 focus:ring-[#0101B7]/10";

export const fieldSelectClass =
  "w-full appearance-none rounded-lg border border-transparent bg-[#F0F2FF] px-4 py-3 pr-10 text-sm !text-[#17213A] outline-none transition focus:border-[#8DCCF1] focus:ring-2 focus:ring-[#0101B7]/10";

export function PlusIcon() {
  return <PlusCircle className="h-4 w-4" />;
}

export function ChevronIcon() {
  return <ChevronDown className="h-4 w-4" />;
}

export function FormFieldCard({
  children,
  accent = false,
  footer,
}: {
  children: ReactNode;
  accent?: boolean;
  footer?: ReactNode;
}) {
  return (
    <section
      className={`overflow-hidden rounded-xl border border-[#E8EAF2] bg-white !text-[#17213A] shadow-sm ${
        accent ? "border-l-[5px] border-l-[#0101B7]" : ""
      }`}
    >
      <div className="px-5 pb-5 pt-4">
        <div className="mb-3 flex justify-center">
          <GripVertical
            size={17}
            className="cursor-grab text-[#AAB4C5]"
          />
        </div>

        {children}
      </div>

      {footer}
    </section>
  );
}

export function FieldFooter({
  showInManageTable = false,
  onShowInManageTableChange,
  onAddLogic,
  onDelete,
}: {
  showInManageTable?: boolean;
  onShowInManageTableChange?: (value: boolean) => void;
  onAddLogic?: () => void;
  onDelete?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF0F6] bg-[#FCFCFF] px-5 py-3 !text-[#30364B]">
      <button
        type="button"
        className="text-[#68748A] hover:text-[#0101B7]"
        aria-label="Informasi field"
        title="Informasi field"
      >
        <Info size={19} />
      </button>

      <div className="ml-auto flex flex-wrap items-center gap-3">
        {onAddLogic && (
          <button
            type="button"
            onClick={onAddLogic}
            className="text-[#68748A] hover:text-[#0101B7]"
            title="Tambah logika"
            aria-label="Tambah logika"
          >
            <GitBranch size={18} />
          </button>
        )}

        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="text-[#68748A] hover:text-red-600"
            title="Hapus field"
            aria-label="Hapus field"
          >
            <Trash2 size={18} />
          </button>
        )}

        {onShowInManageTableChange && (
          <label className="flex cursor-pointer items-center gap-2 text-xs text-[#30364B]">
            Tampilkan di Tabel Manage User

            <input
              type="checkbox"
              checked={showInManageTable}
              onChange={(e) =>
                onShowInManageTableChange(e.target.checked)
              }
              className="sr-only"
            />

            <span
              className={`relative h-5 w-10 rounded-full transition ${
                showInManageTable
                  ? "bg-[#0101B7]"
                  : "bg-[#C7C8D0]"
              }`}
            >
              <span
                className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition ${
                  showInManageTable
                    ? "left-[22px]"
                    : "left-0.5"
                }`}
              />
            </span>
          </label>
        )}
      </div>
    </div>
  );
}

export function FieldSelect({
  value,
  children,
  onChange,
}: {
  value: string;
  children: ReactNode;
  onChange?: (value: string) => void;
}) {
  const contextOnChange = useContext(FieldTypeChangeContext);

  const selectedType = QUESTION_TYPE_OPTIONS.find(
    (option) => option.value === value
  );

  if (contextOnChange && selectedType) {
    const Icon = selectedType.Icon;

    return (
      <div className="relative w-full sm:w-52">
        <span className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-[#0101B7]">
          <Icon size={17} />
        </span>

        <select
          value={value}
          onChange={(e) =>
            contextOnChange(
              e.target.value as FieldTypeSelection
            )
          }
          aria-label="Pilih tipe pertanyaan"
          className={`${fieldSelectClass} cursor-pointer pl-10`}
        >
          {QUESTION_TYPE_OPTIONS.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="bg-white text-[#17213A]"
            >
              {option.label}
            </option>
          ))}
        </select>

        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#68748A]">
          <ChevronIcon />
        </span>
      </div>
    );
  }

  return (
    <div className="relative w-full sm:w-52">
      <select
        value={value}
        disabled={!onChange}
        onChange={(e) => onChange?.(e.target.value)}
        className={`${fieldSelectClass} disabled:cursor-default disabled:opacity-100`}
      >
        {children}
      </select>

      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#68748A]">
        <ChevronIcon />
      </span>
    </div>
  );
}

export function AddButton({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-md bg-[#EEF0FF] px-3 py-2 text-xs font-semibold text-[#0101B7] hover:bg-[#E5EDFF]"
    >
      <PlusIcon />
      {children}
    </button>
  );
}
