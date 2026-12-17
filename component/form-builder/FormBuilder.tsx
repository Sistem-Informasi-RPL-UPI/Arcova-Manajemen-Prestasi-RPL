"use client";

import { useState } from "react";
import { Eye, Layers3 } from "lucide-react";

import CategoryHeaderCard from "./blocks/CategoryHeaderCard";
import MatrixCard from "./blocks/MatrixCard";
import SideToolbar from "./blocks/SideToolbar";
import DropdownField from "./fields/DropdownField";
import TableField from "./fields/TableField";
import TextField from "./fields/TextField";
import UploadField from "./fields/UploadField";
import LogicModal, { type LogicSource } from "./modal/LogicModal";

import type {
  BuilderField,
  CalcMethod,
  FieldCommonProps,
  FormBuilderData,
  GroupOption,
  MatrixConfig,
} from "./types";

import {
  applyMatchTo,
  createField,
  describeLogic,
  pruneLogic,
} from "./utils";

export interface FormBuilderProps {
  initial?: FormBuilderData;
  groups: GroupOption[];
  backHref?: string;
  onSave?: (data: FormBuilderData) => void;
}

const EMPTY_MATRIX: MatrixConfig = {
  rowVariable: "",
  columnVariable: "",
  variableOptions: [],
  rows: [],
  columns: [],
  values: {},
};

const FIELD_TYPE_ORDER: Record<BuilderField["type"], number> = {
  text: 1,
  date: 1,
  paragraph: 1,
  dropdown: 2,
  table: 3,
  upload: 4,
};

function sortFieldsByType(list: BuilderField[]): BuilderField[] {
  return [...list].sort(
    (a, b) => FIELD_TYPE_ORDER[a.type] - FIELD_TYPE_ORDER[b.type]
  );
}

export default function FormBuilder({
  initial,
  groups,
  backHref = "/admin/manage/prestasi",
  onSave,
}: FormBuilderProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [groupId, setGroupId] = useState(
    initial?.groupId ?? groups[0]?.id ?? ""
  );
  const [icon, setIcon] = useState<FormBuilderData["icon"]>(initial?.icon ?? null);
  const [method, setMethod] = useState<CalcMethod>(
    initial?.method ?? "average"
  );
  const [fields, setFields] = useState<BuilderField[]>(() =>
    sortFieldsByType(initial?.fields ?? [])
  );
  const [matrix, setMatrix] = useState<MatrixConfig>(
    initial?.matrix ?? EMPTY_MATRIX
  );

  const [activeId, setActiveId] = useState<string | null>(
    initial?.fields?.[0]?.id ?? null
  );
  const [logicTargetId, setLogicTargetId] = useState<string | null>(null);

  const updateField = (id: string, updates: Partial<BuilderField>) => {
    setFields((current) =>
      sortFieldsByType(
        pruneLogic(
          current.map((field) =>
            field.id === id ? { ...field, ...updates } : field
          )
        )
      )
    );
  };

  const deleteField = (id: string) => {
    setFields((current) =>
      pruneLogic(current.filter((field) => field.id !== id))
    );

    setActiveId((current) => (current === id ? null : current));
  };

  const moveField = (id: string, direction: -1 | 1) => {
    setFields((current) => {
      const index = current.findIndex((field) => field.id === id);
      const target = index + direction;

      if (
        index < 0 ||
        target < 0 ||
        target >= current.length
      ) {
        return current;
      }

      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];

      return sortFieldsByType(next);
    });
  };

  const addField = () => {
    const field = createField("text");

    setFields((current) => sortFieldsByType([...current, field]));
    setActiveId(field.id);

    requestAnimationFrame(() => {
      document
        .getElementById(`field-${field.id}`)
        ?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

      document
        .getElementById(`field-title-${field.id}`)
        ?.focus({ preventScroll: true });
    });
  };

  // Pertanyaan yang sedang dipilih (toolbar menempel di kartunya)
  const activeField =
    fields.find((field) => field.id === activeId) ?? null;

  const toggleActiveShowInManageTable = () => {
    if (!activeField) return;

    updateField(activeField.id, {
      showInManageTable: !activeField.showInManageTable,
    });
  };

  // Hanya dropdown sebelum field target yang dapat
  // digunakan sebagai sumber conditional logic.
  const logicTargetIndex = fields.findIndex(
    (field) => field.id === logicTargetId
  );

  const logicTarget =
    logicTargetIndex >= 0 ? fields[logicTargetIndex] : null;

  const logicSources: LogicSource[] = logicTarget
    ? fields
        .slice(0, logicTargetIndex)
        .filter((field) => field.type === "dropdown")
        .map((field) => ({
          id: field.id,
          label: field.title || "Tanpa judul",
          options: field.options.map((option) => ({
            id: option.id,
            label: option.label,
          })),
        }))
    : [];

  const handleSave = () => {
    onSave?.({
      title,
      icon,
      groupId,
      method,
      fields,
      matrix,
    });
  };

  const toolbarProps = {
    onAdd: addField,
    onSave: handleSave,
    showInManageTable: activeField?.showInManageTable ?? false,
    eyeDisabled: !activeField,
    onToggleShowInManageTable: toggleActiveShowInManageTable,
  };

  // Toolbar di samping kartu (layar lebar). Tetap terlihat saat kartu
  // panjang di-scroll, seperti Google Form.
  const floatingToolbar = (
    <div className="pointer-events-none absolute inset-y-0 left-full ml-5 hidden w-[58px] lg:block">
      <div className="pointer-events-auto sticky top-28">
        <SideToolbar variant="floating" {...toolbarProps} />
      </div>
    </div>
  );

  const renderField = (field: BuilderField, index: number) => {
    const common: FieldCommonProps = {
      id: field.id,
      title: field.title,

      onTitleChange: (value) =>
        updateField(field.id, { title: value }),

      type: field.type,

      onTypeChange: (type) =>
        updateField(field.id, { type }),

      active: activeId === field.id,

      collapsed: activeId !== field.id,

      onActivate: () => setActiveId(field.id),

      logicLabel: describeLogic(field, fields),

      onAddLogic: () => setLogicTargetId(field.id),

      onRemoveLogic: () =>
        updateField(field.id, { logic: null }),

      // Pengaturan "Tampilkan di Tabel Manage User" sekarang lewat
      // ikon mata di toolbar, jadi toggle di footer kartu tidak dipakai.

      onDelete: () => deleteField(field.id),

      onMoveUp:
        index > 0
          ? () => moveField(field.id, -1)
          : undefined,

      onMoveDown:
        index < fields.length - 1
          ? () => moveField(field.id, 1)
          : undefined,
    };

    switch (field.type) {
      case "text":
      case "date":
      case "paragraph":
        return (
          <TextField
            {...common}
            placeholder={field.placeholder}
            onPlaceholderChange={(placeholder) =>
              updateField(field.id, { placeholder })
            }
          />
        );

      case "dropdown":
        return (
          <DropdownField
            {...common}
            options={field.options}
            onOptionsChange={(options) =>
              updateField(field.id, { options })
            }
            showPoints={method === "average"}
          />
        );

      case "table":
        return (
          <TableField
            {...common}
            columns={field.columns}
            onColumnsChange={(columns) =>
              updateField(field.id, { columns })
            }
            matchTo={field.matchTo}
            onMatchToChange={(matchTo) =>
              updateField(field.id, {
                matchTo,
                columns: applyMatchTo(field.columns, matchTo),
              })
            }
          />
        );

      case "upload":
        return (
          <UploadField
            {...common}
            acceptedFormats={field.acceptedFormats}
            maxSizeMb={field.maxSizeMb}
          />
        );

      default:
        return null;
    }
  };

  return (
    <main className="min-h-screen bg-[#F2F7FF] pb-24">

      {/* Konten utama */}
      <div className="mx-auto flex w-full max-w-[1120px] items-start gap-5 px-4 py-7 sm:px-6 lg:py-9">
        <div className="min-w-0 flex-1 space-y-5">
          {/* Header kategori (toolbar menempel di sini kalau belum ada pertanyaan dipilih).
              z-20 supaya popup pemilih ikon tidak tertutup kartu di bawahnya. */}
          <div className="relative z-20">
            <div onClick={() => setActiveId(null)}>
              <CategoryHeaderCard
                title={title}
                onTitleChange={setTitle}
                icon={icon}
                onIconChange={setIcon}
                groups={groups}
                groupId={groupId}
                onGroupChange={setGroupId}
                method={method}
                onMethodChange={setMethod}
              />
            </div>

            {!activeField && floatingToolbar}
          </div>

          {/* Matriks */}
          {method === "matrix" && (
            <MatrixCard
              matrix={matrix}
              onChange={setMatrix}
            />
          )}

          {/* Daftar pertanyaan */}
          <div className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="relative">
                {renderField(field, index)}

                {/* Penanda: pertanyaan ini tampil di Tabel Manage User */}
                {field.showInManageTable && (
                  <span
                    title="Tampil di Tabel Manage User"
                    className="pointer-events-none absolute right-4 top-3 inline-flex items-center gap-1 rounded-full bg-[#E8F5FF] px-2 py-0.5 text-[10px] font-bold text-[#0875A5]"
                  >
                    <Eye className="size-3" aria-hidden="true" />
                    Tabel Manage
                  </span>
                )}

                {field.id === activeId && floatingToolbar}
              </div>
            ))}
          </div>

          {/* Empty state */}
          {fields.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#BFCBF0] bg-white px-6 py-12 text-center">
              <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-[#EEF0FF] text-[#2032B5]">
                <Layers3 className="size-6" />
              </div>

              <h3 className="font-bold text-[#17213A]">
                Belum ada pertanyaan
              </h3>

              <p className="mt-1 text-sm text-[#7B8298]">
                Gunakan toolbar untuk menambahkan field pertama.
              </p>
            </div>
          )}
        </div>

        {/* Ruang kosong untuk toolbar yang melayang di samping kartu */}
        <div aria-hidden="true" className="hidden w-[58px] shrink-0 lg:block" />
      </div>

      {/* Toolbar bawah untuk layar sempit */}
      <SideToolbar variant="dock" {...toolbarProps} />

      {/* Modal conditional logic */}
      <LogicModal
        open={!!logicTarget}
        onClose={() => setLogicTargetId(null)}
        sources={logicSources}
        initial={logicTarget?.logic}
        onSave={(logic) => {
          if (logicTargetId) {
            updateField(logicTargetId, { logic });
          }

          setLogicTargetId(null);
        }}
      />
    </main>
  );
}