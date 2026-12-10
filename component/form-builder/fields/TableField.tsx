"use client";

import { useState } from "react";
import { Link2, Lock, Pencil, Plus, TextCursorInput, Trash2 } from "lucide-react";

import {
  AddButton,
  CollapsedTitle,
  FieldHeader,
  FormFieldCard,
  StandardFooter,
} from "../shared";
import type {
  FieldCommonProps,
  MatchTo,
  TableColumn,
  TableColumnType,
} from "../types";
import { cn, uid } from "../utils";

interface TableFieldProps extends FieldCommonProps {
  columns: TableColumn[];
  onColumnsChange: (columns: TableColumn[]) => void;
  matchTo: MatchTo;
  onMatchToChange: (matchTo: MatchTo) => void;
}

/** "Auto-Fill Readonly" dikelola lewat Match to, bukan dipilih manual. */
const EDITABLE_TYPES: TableColumnType[] = ["String", "Number", "Date", "Boolean", "Enum"];

const MATCH_LABEL: Record<MatchTo, string> = {
  none: "None",
  mahasiswa: "mahasiswa",
  dosen: "dosen",
};

const pillClass =
  "inline-flex items-center gap-1.5 rounded-full bg-[#E4E4FF] px-3 py-1 text-xs font-bold text-[#2A2B92]";

function MatchToPill({
  value,
  onChange,
}: {
  value: MatchTo;
  onChange?: (value: MatchTo) => void;
}) {
  const content = (
    <>
      <Link2 className="size-3.5" aria-hidden="true" />
      Match to: {MATCH_LABEL[value]}
    </>
  );

  if (!onChange) {
    return <span className={cn(pillClass, "mt-1.5")}>{content}</span>;
  }

  // Pill tampil seperti Figma; <select> transparan di atasnya yang menangani klik.
  return (
    <span
      className={cn(
        pillClass,
        "relative mt-1.5 focus-within:ring-2 focus-within:ring-[#0101B7]/30"
      )}
    >
      {content}
      <select
        aria-label="Match to"
        value={value}
        onChange={(e) => onChange(e.target.value as MatchTo)}
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        {(Object.keys(MATCH_LABEL) as MatchTo[]).map((key) => (
          <option key={key} value={key}>
            {MATCH_LABEL[key]}
          </option>
        ))}
      </select>
    </span>
  );
}

function TypeChip({
  column,
  onChange,
}: {
  column: TableColumn;
  onChange?: (type: TableColumnType) => void;
}) {
  if (column.type === "Auto-Fill Readonly") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#ECECF6] px-2.5 py-1 text-xs font-semibold text-[#4F5060]">
        <Lock className="size-3.5" aria-hidden="true" />
        Auto-Fill Readonly
      </span>
    );
  }

  const chip = (
    <>
      <TextCursorInput className="size-3.5" aria-hidden="true" />
      {column.type}
    </>
  );
  const chipClass =
    "inline-flex items-center gap-1.5 rounded-lg bg-[#E4E4FF] px-2.5 py-1 text-xs font-semibold text-[#2A2B92]";

  if (!onChange) return <span className={chipClass}>{chip}</span>;

  return (
    <span
      className={cn(
        chipClass,
        "relative focus-within:ring-2 focus-within:ring-[#0101B7]/30"
      )}
    >
      {chip}
      <select
        aria-label={`Tipe kolom ${column.name}`}
        value={column.type}
        onChange={(e) => onChange(e.target.value as TableColumnType)}
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        {EDITABLE_TYPES.map((type) => (
          <option key={type} value={type}>
            {type}
          </option>
        ))}
      </select>
    </span>
  );
}

const thClass =
  "px-3 py-3 text-[11px] font-medium uppercase tracking-wide text-[#454555]";

export default function TableField({
  columns,
  onColumnsChange,
  matchTo,
  onMatchToChange,
  ...field
}: TableFieldProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  const addColumn = () => {
    const id = uid();
    onColumnsChange([...columns, { id, name: "Kolom Baru", type: "String" }]);
    setEditingId(id);
  };

  const updateColumn = (id: string, value: Partial<TableColumn>) =>
    onColumnsChange(columns.map((c) => (c.id === id ? { ...c, ...value } : c)));

  const removeColumn = (id: string) =>
    onColumnsChange(columns.filter((c) => c.id !== id));

  const collapsed = !!field.collapsed;

  return (
    <FormFieldCard
      id={field.id}
      active={field.active}
      collapsed={collapsed}
      onActivate={field.onActivate}
      logicLabel={field.logicLabel}
      onRemoveLogic={field.onRemoveLogic}
      onMoveUp={field.onMoveUp}
      onMoveDown={field.onMoveDown}
      dragProps={field.dragProps}
      dragRef={field.dragRef}
      footer={<StandardFooter {...field} />}
    >
      {collapsed ? (
        <div className="mb-4">
          <CollapsedTitle title={field.title} />
          <MatchToPill value={matchTo} />
        </div>
      ) : (
        <FieldHeader
          {...field}
          below={<MatchToPill value={matchTo} onChange={onMatchToChange} />}
        />
      )}

      <div className="rounded-2xl bg-[#F8F8FF] p-4">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-[#ECECF8]">
              <th className={thClass}>Nama Kolom (Field Name)</th>
              <th className={cn(thClass, "w-[34%]")}>Tipe Input / Sumber Data</th>
              {!collapsed && <th className={cn(thClass, "w-24 text-right")}>Aksi</th>}
            </tr>
          </thead>

          <tbody>
            {columns.map((column) => {
              const locked = column.type === "Auto-Fill Readonly";

              return (
                <tr
                  key={column.id}
                  className="border-b border-[#ECECF8] last:border-0"
                >
                  <td className="px-3 py-3.5 text-[15px] text-[#1C2438]">
                    {!collapsed && editingId === column.id ? (
                      <input
                        autoFocus
                        value={column.name}
                        onFocus={(e) => e.currentTarget.select()}
                        onChange={(e) => updateColumn(column.id, { name: e.target.value })}
                        onBlur={() => setEditingId(null)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === "Escape") setEditingId(null);
                        }}
                        aria-label="Nama kolom"
                        className="w-full rounded-md bg-white px-2 py-1 text-[15px] outline-none ring-2 ring-[#0101B7]/20"
                      />
                    ) : (
                      <span
                        onDoubleClick={() => !collapsed && !locked && setEditingId(column.id)}
                        className={column.name ? "" : "text-[#ACADB1]"}
                      >
                        {column.name || "Kolom tanpa nama"}
                      </span>
                    )}
                  </td>

                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-3">
                      <TypeChip
                        column={column}
                        onChange={
                          collapsed ? undefined : (type) => updateColumn(column.id, { type })
                        }
                      />

                                            {column.type === "Enum" &&
                        (collapsed ? (
                          <span className="text-xs text-[#6B6F85]">
                            {(column.values ?? []).map((v) => v.trim()).filter(Boolean).join(", ")}
                          </span>
                        ) : (
                          <input
                            value={(column.values ?? []).join(",")}
                            onChange={(e) =>
                              updateColumn(column.id, { values: e.target.value.split(",") })
                            }
                            placeholder="Pilihan, pisahkan dengan koma (cth. Ketua,Anggota)"
                            aria-label={`Pilihan kolom ${column.name}`}
                            className="w-full min-w-40 rounded-md bg-white px-2 py-1 text-xs outline-none ring-1 ring-[#0101B7]/20 focus:ring-2"
                          />
                        ))}

                      {!collapsed && !locked && column.type !== "Enum" && (
                        // Tombol "+" ada di Figma, tapi fungsinya belum didefinisikan.
                        // TODO: sambungkan saat spesifikasi pengaturan kolom ada.
                        <button
                          type="button"
                          aria-label={`Pengaturan tambahan kolom ${column.name}`}
                          className="text-[#0101B7] transition hover:text-[#0B0B8C]"
                        >
                          <Plus className="size-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </td>

                  {!collapsed && (
                    <td className="px-3 py-3.5 text-right">
                      {!locked && (
                        <div className="inline-flex items-center gap-3 text-[#6B6F85]">
                          <button
                            type="button"
                            onClick={() => setEditingId(column.id)}
                            aria-label={`Ubah nama kolom ${column.name}`}
                            className="transition hover:text-[#0101B7]"
                          >
                            <Pencil className="size-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeColumn(column.id)}
                            aria-label={`Hapus kolom ${column.name}`}
                            className="transition hover:text-red-600"
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>

        {!collapsed && (
          <div className="mt-2 pb-2 pl-1.5">
            <AddButton variant="ghost" onClick={addColumn}>
              Tambah Kolom Skema Tabel
            </AddButton>
          </div>
        )}
      </div>
    </FormFieldCard>
  );
}
