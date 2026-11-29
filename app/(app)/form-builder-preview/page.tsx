
"use client";

import { useMemo, useState } from "react";
import {
  PlusCircle,
  Eye,
  Save,
  ArrowUp,
  ArrowDown,
  X,
  GitBranch,
} from "lucide-react";

import {
  DropdownField,
  TextField,
  TableField,
  UploadField,
  MatrixField,
  LogicModal,
  TitleField,
} from "@/component/form-builder";

import {
  FieldSelect,
  FieldTypeChangeContext,
} from "@/component/form-builder/shared";

import type {
  FieldTypeSelection,
} from "@/component/form-builder/shared";

import type {
  FieldOption,
  TableColumn,
  MatrixColumn,
  MatrixRow,
  MatrixValues,
} from "@/component/form-builder";

type FieldType =
  | "title"
  | "text"
  | "dropdown"
  | "table"
  | "upload"
  | "matrix";

type CalculationMethod = "average" | "matrix";

interface FieldCondition {
  sourceFieldId: string;
  sourceInput: string;
  targetValue: string;
}

interface FormField {
  id: string;
  type: FieldType;
  title: string;
  value: string;
  showInManageTable: boolean;
  options: FieldOption[];
  columns: TableColumn[];
  rows: MatrixRow[];
  matrixColumns: MatrixColumn[];
  matrixValues: MatrixValues;
  multiline: boolean;
  condition?: FieldCondition;
}

interface LogicData {
  sourceInput: string;
  targetValue: string;
}

type TableAnswer = Record<string, string>;

const GROUP_OPTIONS = [
  "Group A: Pengalaman Belajar dari Program Pembinaan Mahasiswa",
];

const MENU_OPTIONS: {
  type: FieldTypeSelection;
  label: string;
  description: string;
  icon: string;
}[] = [
  {
    type: "title",
    label: "Judul",
    description: "Menambahkan judul atau deskripsi bagian",
    icon: "T",
  },
  {
    type: "short",
    label: "Teks Singkat",
    description: "Jawaban berupa satu baris teks",
    icon: "☰",
  },
  {
    type: "long",
    label: "Teks Panjang",
    description: "Jawaban berupa paragraf",
    icon: "≡",
  },
  {
    type: "dropdown",
    label: "Dropdown",
    description: "Pilihan dari beberapa opsi",
    icon: "⌄",
  },
  {
    type: "table",
    label: "Tabel Data",
    description: "Tabel dengan kolom yang dapat diatur",
    icon: "▦",
  },
  {
    type: "upload",
    label: "Upload Berkas / File",
    description: "Unggah dokumen atau bukti prestasi",
    icon: "⇧",
  },
  {
    type: "logic",
    label: "Pop-up Logika",
    description: "Mengatur pertanyaan bersyarat",
    icon: "⑂",
  },
  {
    type: "matrix",
    label: "Tabel Matrix",
    description: "Penilaian berdasarkan baris dan kolom",
    icon: "▤",
  },
];

function createDefaultOptions(): FieldOption[] {
  return [
    {
      id: crypto.randomUUID(),
      label: "Individual",
      points: 0,
    },
    {
      id: crypto.randomUUID(),
      label: "Beregu / Tim",
      points: 0,
    },
  ];
}

function createField(
  selection: FieldTypeSelection
): FormField | null {
  if (selection === "logic") return null;

  const type: FieldType =
    selection === "short" || selection === "long"
      ? "text"
      : selection;

  return {
    id: crypto.randomUUID(),
    type,
    title: type === "title" ? "Judul Bagian" : "",
    value: "",
    showInManageTable: false,
    options:
      type === "dropdown"
        ? createDefaultOptions()
        : [],
    columns: [],
    rows: [],
    matrixColumns: [],
    matrixValues: {},
    multiline: selection === "long",
  };
}

const INITIAL_FIELDS: FormField[] = [
  {
    id: "initial-field-1",
    type: "text",
    title: "",
    value: "",
    showInManageTable: false,
    options: [],
    columns: [],
    rows: [],
    matrixColumns: [],
    matrixValues: {},
    multiline: false,
  },
];

export default function FormPage() {
  /* =====================================================
     FORM INFORMATION
  ===================================================== */

  const [formTitle, setFormTitle] = useState(
    "Program Kreativitas Mahasiswa (PKM)"
  );

  const [group, setGroup] = useState(GROUP_OPTIONS[0]);

  const [calculationMethod, setCalculationMethod] =
    useState<CalculationMethod>("average");

  /* =====================================================
     FIELDS
  ===================================================== */

  const [fields, setFields] =
    useState<FormField[]>(INITIAL_FIELDS);

  const [activeFieldId, setActiveFieldId] =
    useState<string | null>("initial-field-1");

  const [showAddMenu, setShowAddMenu] = useState(false);

  /* =====================================================
     LOGIC
  ===================================================== */

  const [logicOpen, setLogicOpen] = useState(false);

  const [activeLogicField, setActiveLogicField] =
    useState<string | null>(null);

  /* =====================================================
     PREVIEW ANSWERS
  ===================================================== */

  const [previewMode, setPreviewMode] = useState(false);

  const [previewAnswers, setPreviewAnswers] =
    useState<Record<string, string>>({});

  const [previewTables, setPreviewTables] =
    useState<Record<string, TableAnswer[]>>({});

  const [notice, setNotice] = useState("");

  const activeLogicSource = fields.find(
    (field) => field.id === activeLogicField
  );

  const logicSourceOptions = useMemo(
    () => [
      activeLogicSource?.title.trim() ||
        "Kategori Peserta",
    ],
    [activeLogicSource?.title]
  );

  const logicTargetOptions = useMemo(() => {
    const options =
      activeLogicSource?.options
        .map((option) => option.label.trim())
        .filter(Boolean) ?? [];

    return options.length
      ? options
      : ["Beregu / Tim", "Individual"];
  }, [activeLogicSource?.options]);

  /* =====================================================
     UPDATE FIELD
  ===================================================== */

  const updateField = (
    id: string,
    updates: Partial<FormField>
  ) => {
    setFields((current) =>
      current.map((field) =>
        field.id === id
          ? { ...field, ...updates }
          : field
      )
    );
  };

  /* =====================================================
     OPEN LOGIC MODAL
  ===================================================== */

  const openLogic = (requestedId: string | null) => {
    const source =
      fields.find(
        (field) =>
          field.id === requestedId &&
          field.type === "dropdown"
      ) ??
      fields.find(
        (field) => field.type === "dropdown"
      );

    if (!source) {
      setNotice(
        "Tambahkan pertanyaan Dropdown terlebih dahulu untuk membuat logika."
      );
      return;
    }

    setNotice("");
    setActiveFieldId(source.id);
    setActiveLogicField(source.id);
    setLogicOpen(true);
    setShowAddMenu(false);
  };

  /* =====================================================
     SAVE LOGIC
     AUTOMATICALLY CREATE CONDITIONAL TABLE
  ===================================================== */

  const saveLogic = (logic: LogicData) => {
    if (!activeLogicField) return;

    const sourceField = fields.find(
      (field) => field.id === activeLogicField
    );

    if (!sourceField) return;

    const isTeam =
      logic.targetValue.toLowerCase().includes("regu") ||
      logic.targetValue.toLowerCase().includes("tim");

    const conditionalField: FormField = {
      id: crypto.randomUUID(),
      type: "table",
      title: isTeam
        ? "Data Anggota Tim"
        : `Data Peserta ${logic.targetValue}`,

      value: "",
      showInManageTable: false,
      options: [],

      columns: [
        {
          id: crypto.randomUUID(),
          name: "Nama Lengkap",
          type: "String",
        },
        {
          id: crypto.randomUUID(),
          name: "NIM",
          type: "String",
        },
      ],

      rows: [],
      matrixColumns: [],
      matrixValues: {},
      multiline: false,

      condition: {
        sourceFieldId: sourceField.id,
        sourceInput: logic.sourceInput,
        targetValue: logic.targetValue,
      },
    };

    setFields((current) => {
      /*
       * Hapus pertanyaan lama dengan sumber dan target
       * yang sama agar tidak membuat card duplikat.
       */

      const updated = current.filter(
        (field) =>
          !(
            field.condition?.sourceFieldId ===
              sourceField.id &&
            field.condition?.targetValue ===
              logic.targetValue
          )
      );

      const sourceIndex = updated.findIndex(
        (field) => field.id === sourceField.id
      );

      let insertIndex = sourceIndex + 1;

      /*
       * Pertahankan kelompok card bersyarat dari
       * sumber dropdown yang sama.
       */

      while (
        insertIndex < updated.length &&
        updated[insertIndex].condition?.sourceFieldId ===
          sourceField.id
      ) {
        insertIndex++;
      }

      updated.splice(insertIndex, 0, conditionalField);

      return updated;
    });

    setActiveFieldId(conditionalField.id);
    setActiveLogicField(null);
    setLogicOpen(false);
    setShowAddMenu(false);
  };

  /* =====================================================
     CLOSE LOGIC
  ===================================================== */

  const closeLogic = () => {
    setLogicOpen(false);
    setActiveLogicField(null);
  };

  /* =====================================================
     INSERT FIELD
  ===================================================== */

  const insertField = (
    selection: FieldTypeSelection
  ) => {
    if (selection === "logic") {
      openLogic(activeFieldId);
      return;
    }

    const newField = createField(selection);

    if (!newField) return;

    setFields((current) => {
      const index = current.findIndex(
        (field) => field.id === activeFieldId
      );

      const updated = [...current];

      if (index === -1) {
        updated.push(newField);
      } else {
        updated.splice(index + 1, 0, newField);
      }

      return updated;
    });

    setActiveFieldId(newField.id);
    setShowAddMenu(false);
  };

  /* =====================================================
     CHANGE FIELD TYPE
  ===================================================== */

  const changeFieldType = (
    fieldId: string,
    selection: FieldTypeSelection
  ) => {
    if (selection === "logic") {
      openLogic(fieldId);
      return;
    }

    setFields((current) =>
      current.map((field) => {
        if (field.id !== fieldId) return field;

        if (
          selection === "short" ||
          selection === "long"
        ) {
          return {
            ...field,
            type: "text",
            multiline: selection === "long",
          };
        }

        const nextType = selection as FieldType;

        return {
          ...field,
          type: nextType,
          multiline: false,
          options:
            nextType === "dropdown" &&
            field.options.length === 0
              ? createDefaultOptions()
              : field.options,
        };
      })
    );
  };

  /* =====================================================
     DELETE FIELD
  ===================================================== */

  const deleteField = (id: string) => {
    setFields((current) =>
      current.filter(
        (field) =>
          field.id !== id &&
          field.condition?.sourceFieldId !== id
      )
    );

    if (activeFieldId === id) {
      setActiveFieldId(null);
    }

    setPreviewAnswers((current) => {
      const updated = { ...current };
      delete updated[id];
      return updated;
    });
  };

  /* =====================================================
     MOVE FIELD
  ===================================================== */

  const moveField = (
    id: string,
    direction: -1 | 1
  ) => {
    setFields((current) => {
      const index = current.findIndex(
        (field) => field.id === id
      );

      const targetIndex = index + direction;

      if (
        index < 0 ||
        targetIndex < 0 ||
        targetIndex >= current.length
      ) {
        return current;
      }

      const updated = [...current];

      [updated[index], updated[targetIndex]] = [
        updated[targetIndex],
        updated[index],
      ];

      return updated;
    });
  };

  /* =====================================================
     PREVIEW ANSWER
  ===================================================== */

  const updatePreviewAnswer = (
    fieldId: string,
    value: string
  ) => {
    setPreviewAnswers((current) => ({
      ...current,
      [fieldId]: value,
    }));
  };

  /* =====================================================
     PREVIEW TABLE
  ===================================================== */

  const updatePreviewTableCell = (
    fieldId: string,
    rowIndex: number,
    columnId: string,
    value: string
  ) => {
    setPreviewTables((current) => {
      const rows = [...(current[fieldId] ?? [{}])];

      rows[rowIndex] = {
        ...rows[rowIndex],
        [columnId]: value,
      };

      return {
        ...current,
        [fieldId]: rows,
      };
    });
  };

  const addPreviewTableRow = (fieldId: string) => {
    setPreviewTables((current) => ({
      ...current,
      [fieldId]: [
        ...(current[fieldId] ?? [{}]),
        {},
      ],
    }));
  };

  /* =====================================================
     RENDER FIELD
  ===================================================== */

  const renderField = (
    field: FormField,
    index: number
  ) => {
    const commonProps = {
      title: field.title,

      onTitleChange: (value: string) =>
        updateField(field.id, {
          title: value,
        }),

      showInManageTable: field.showInManageTable,

      onShowInManageTableChange: (
        value: boolean
      ) =>
        updateField(field.id, {
          showInManageTable: value,
        }),

      onDelete: () => deleteField(field.id),
    };

    switch (field.type) {
      case "title":
        return (
          <section className="overflow-hidden rounded-xl border border-[#E8EAF2] bg-white text-[#17213A] shadow-sm">
            <div className="p-5">
              <TitleField
                value={field.title}
                onChange={(value) =>
                  updateField(field.id, {
                    title: value,
                  })
                }
                placeholder="Judul Bagian"
              />

              <textarea
                value={field.value}
                onChange={(e) =>
                  updateField(field.id, {
                    value: e.target.value,
                  })
                }
                placeholder="Deskripsi bagian (opsional)"
                rows={2}
                className="mt-3 w-full resize-none rounded-lg bg-[#F2F7FF] px-4 py-3 text-sm text-[#17213A] placeholder:text-[#7D8799] outline-none"
              />

              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => deleteField(field.id)}
                  className="text-xs text-red-600"
                >
                  Hapus Judul
                </button>
              </div>
            </div>
          </section>
        );

      case "text":
        return (
          <TextField
            {...commonProps}
            value={field.value}
            onValueChange={(value) =>
              updateField(field.id, { value })
            }
            multiline={field.multiline}
            onMultilineChange={(multiline) =>
              updateField(field.id, {
                multiline,
              })
            }
          />
        );

      case "dropdown":
        return (
          <DropdownField
            {...commonProps}
            options={field.options}
            onOptionsChange={(options) =>
              updateField(field.id, { options })
            }
            showPoints={calculationMethod === "average"}
            accent={index === 0}
            onAddLogic={() => openLogic(field.id)}
          />
        );

      case "table":
        return (
          <TableField
            {...commonProps}
            columns={field.columns}
            onColumnsChange={(columns) =>
              updateField(field.id, { columns })
            }
            matchTo={
              field.condition
                ? field.condition.sourceInput
                : "None"
            }
          />
        );

      case "upload":
        return (
          <UploadField
            {...commonProps}
            acceptedFormats={[
              "PDF",
              "JPG",
              "JPEG",
              "PNG",
              "DOCX",
            ]}
            maxSizeMb={5}
          />
        );

      case "matrix":
        return (
          <MatrixField
            {...commonProps}
            rows={field.rows}
            columns={field.matrixColumns}
            values={field.matrixValues}
            onValuesChange={(matrixValues) =>
              updateField(field.id, {
                matrixValues,
              })
            }
          />
        );

      default:
        return null;
    }
  };

  /* =====================================================
     PREVIEW FIELD
  ===================================================== */

  const renderPreviewField = (
    field: FormField,
    index: number
  ) => {
    if (field.type === "title") {
      return (
        <div key={field.id} className="mb-5">
          <h3 className="text-lg font-bold text-[#17213A]">
            {field.title || "Judul Bagian"}
          </h3>

          {field.value && (
            <p className="mt-1 text-sm text-[#626579]">
              {field.value}
            </p>
          )}
        </div>
      );
    }

    return (
      <section
        key={field.id}
        className="mb-4 rounded-xl border border-[#E8EAF2] bg-white p-5 text-[#17213A]"
      >
        <p className="mb-3 text-sm font-semibold text-[#17213A]">
          {field.title || `Pertanyaan ${index + 1}`}
        </p>

        {field.type === "text" && (
          field.multiline ? (
            <textarea
              value={previewAnswers[field.id] ?? ""}
              onChange={(e) =>
                updatePreviewAnswer(
                  field.id,
                  e.target.value
                )
              }
              placeholder="Masukkan jawaban"
              rows={3}
              className="w-full rounded-lg bg-[#F2F7FF] p-3 text-sm text-[#17213A] placeholder:text-[#7D8799] outline-none"
            />
          ) : (
            <input
              type="text"
              value={previewAnswers[field.id] ?? ""}
              onChange={(e) =>
                updatePreviewAnswer(
                  field.id,
                  e.target.value
                )
              }
              placeholder="Masukkan jawaban"
              className="w-full rounded-lg bg-[#F2F7FF] p-3 text-sm text-[#17213A] placeholder:text-[#7D8799] outline-none"
            />
          )
        )}

        {field.type === "dropdown" && (
          <select
            value={previewAnswers[field.id] ?? ""}
            onChange={(e) =>
              updatePreviewAnswer(
                field.id,
                e.target.value
              )
            }
            className="w-full rounded-lg bg-[#F2F7FF] p-3 text-sm text-[#17213A] outline-none"
          >
            <option value="" className="text-[#17213A]">
              Pilih jawaban
            </option>

            {field.options.map((option) => (
              <option
                key={option.id}
                value={option.label}
                className="text-[#17213A]"
              >
                {option.label}
              </option>
            ))}
          </select>
        )}

        {field.type === "upload" && (
          <input
            type="file"
            className="w-full rounded-lg border border-dashed border-[#B8C7E5] bg-[#F2F7FF] p-3 text-sm text-[#17213A]"
          />
        )}

        {field.type === "table" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px] border-collapse text-sm text-[#17213A]">
              <thead>
                <tr className="bg-[#F2F7FF] text-left text-[#273047]">
                  {field.columns.map((column) => (
                    <th
                      key={column.id}
                      className="border-b border-[#DDE5F2] p-3"
                    >
                      {column.name}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {(previewTables[field.id] ?? [{}]).map(
                  (row, rowIndex) => (
                    <tr key={rowIndex}>
                      {field.columns.map((column) => (
                        <td
                          key={column.id}
                          className="border-b border-[#E8EAF2] p-2"
                        >
                          <input
                            type={
                              column.type === "Number"
                                ? "number"
                                : "text"
                            }
                            value={row[column.id] ?? ""}
                            onChange={(e) =>
                              updatePreviewTableCell(
                                field.id,
                                rowIndex,
                                column.id,
                                e.target.value
                              )
                            }
                            placeholder={`Masukkan ${column.name}`}
                            className="w-full rounded-md bg-[#F7F9FF] px-3 py-2 text-sm text-[#17213A] placeholder:text-[#8993A5] outline-none focus:ring-1 focus:ring-[#8DCCF1]"
                          />
                        </td>
                      ))}
                    </tr>
                  )
                )}
              </tbody>
            </table>

            <button
              type="button"
              onClick={() =>
                addPreviewTableRow(field.id)
              }
              className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#EEF0FF] px-3 py-2 text-xs font-semibold text-[#0101B7]"
            >
              <PlusCircle size={15} />
              Tambah Anggota
            </button>
          </div>
        )}

        {field.type === "matrix" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#17213A]">
              <thead>
                <tr>
                  <th className="border-b p-2">Baris</th>

                  {field.matrixColumns.map((column) => (
                    <th
                      key={column.id}
                      className="border-b p-2"
                    >
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {field.rows.map((row) => (
                  <tr key={row.id}>
                    <td className="border-b p-2">
                      {row.label}
                    </td>

                    {field.matrixColumns.map((column) => (
                      <td
                        key={column.id}
                        className="border-b p-2"
                      >
                        {field.matrixValues[row.id]?.[
                          column.id
                        ] ?? "-"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    );
  };

  /* =====================================================
     TOOLBAR BUTTONS
  ===================================================== */

  const renderToolbarButtons = () => (
    <>
      <button
        type="button"
        onClick={() =>
          setShowAddMenu((current) => !current)
        }
        title="Tambah pertanyaan"
        aria-label="Tambah pertanyaan"
        className="flex h-10 w-10 items-center justify-center rounded-lg text-[#0101B7] hover:bg-[#F2F7FF]"
      >
        <PlusCircle size={21} />
      </button>

      <div className="h-px w-8 bg-[#E5E7EB]" />

      <button
        type="button"
        onClick={() =>
          setPreviewMode((current) => !current)
        }
        title="Preview formulir"
        aria-label="Preview formulir"
        className="flex h-10 w-10 items-center justify-center rounded-lg text-[#176B9B] hover:bg-[#F2F7FF]"
      >
        <Eye size={20} />
      </button>

      <button
        type="button"
        onClick={() =>
          setNotice(
            "Simpan Draft belum dihubungkan ke API."
          )
        }
        title="Simpan draft"
        aria-label="Simpan draft"
        className="flex h-10 w-10 items-center justify-center rounded-lg text-[#176B9B] hover:bg-[#F2F7FF]"
      >
        <Save size={19} />
      </button>
    </>
  );

  /* =====================================================
     MAIN UI
  ===================================================== */

  return (
    <main
      className="form-builder-root min-h-screen bg-[#F2F7FF] px-4 pb-12 pt-6 text-[#17213A] sm:px-6"
      style={{
        color: "#17213A",
        colorScheme: "light",
      }}
    >
      <style jsx global>{`
        .form-builder-root {
          color: #17213a !important;
          color-scheme: light !important;
        }

        .form-builder-root input:not([type="checkbox"]),
        .form-builder-root textarea,
        .form-builder-root select {
          color: #17213a !important;
        }

        .form-builder-root input::placeholder,
        .form-builder-root textarea::placeholder {
          color: #7d8799 !important;
          opacity: 1;
        }

        .form-builder-root select option {
          color: #17213a !important;
          background: #ffffff !important;
        }

        .form-builder-root table {
          color: #17213a;
        }
      `}</style>

      <div className="mx-auto max-w-[980px] lg:pr-[76px]">

        {/* CATEGORY INFORMATION */}

        <section className="mb-5 overflow-hidden rounded-xl border border-[#E9EBF5] bg-white text-[#17213A] shadow-sm">
          <div className="h-2 bg-[#0101B7]" />

          <div className="p-5 sm:p-6">
            <input
              type="text"
              value={formTitle}
              onChange={(e) =>
                setFormTitle(e.target.value)
              }
              className="mb-3 w-full border-b border-dashed border-[#D9DCE8] bg-transparent pb-2 text-2xl font-bold text-[#17213A] outline-none"
            />

            <label className="mb-2 block text-xs font-medium text-[#30364B]">
              Kelompok Induk (Group Prestasi)
            </label>

            <select
              value={group}
              onChange={(e) =>
                setGroup(e.target.value)
              }
              className="w-full rounded-lg bg-[#F0F2FF] px-4 py-3 text-sm text-[#17213A] outline-none"
            >
              {GROUP_OPTIONS.map((item) => (
                <option
                  key={item}
                  value={item}
                  className="bg-white text-[#17213A]"
                >
                  {item}
                </option>
              ))}
            </select>

            {/* CALCULATION METHOD */}

            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold text-[#273047]">
                Metode Kalkulasi Poin Kategori Ini *
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    setCalculationMethod("average")
                  }
                  className={`rounded-xl border p-4 text-left transition ${
                    calculationMethod === "average"
                      ? "border-[#AAAFFF] bg-[#EEF0FF]"
                      : "border-[#D9DCE8] bg-white hover:bg-[#F8FAFF]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs text-white ${
                        calculationMethod === "average"
                          ? "bg-[#0101B7]"
                          : "bg-[#DDE3F5]"
                      }`}
                    >
                      {calculationMethod === "average"
                        ? "✓"
                        : ""}
                    </span>

                    <span>
                      <strong className="block text-sm text-[#20243A]">
                        Rata-rata Poin Indikator
                      </strong>

                      <span className="mt-1 block text-xs leading-relaxed text-[#626579]">
                        Poin dihitung berdasarkan nilai rata-rata input yang berbobot poin.
                      </span>
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setCalculationMethod("matrix")
                  }
                  className={`rounded-xl border p-4 text-left transition ${
                    calculationMethod === "matrix"
                      ? "border-[#AAAFFF] bg-[#EEF0FF]"
                      : "border-[#D9DCE8] bg-white hover:bg-[#F8FAFF]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs text-white ${
                        calculationMethod === "matrix"
                          ? "bg-[#0101B7]"
                          : "bg-[#DDE3F5]"
                      }`}
                    >
                      {calculationMethod === "matrix"
                        ? "✓"
                        : ""}
                    </span>

                    <span>
                      <strong className="block text-sm text-[#20243A]">
                        Tabel Matriks
                      </strong>

                      <span className="mt-1 block text-xs leading-relaxed text-[#626579]">
                        Poin ditentukan berdasarkan persilangan baris dan kolom pada matriks penilaian.
                      </span>
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* NOTICE */}

        {notice && (
          <div className="mb-4 flex items-center justify-between rounded-lg border border-[#FFD166] bg-[#FFF9E9] px-4 py-3 text-sm text-[#705415]">
            <span>{notice}</span>

            <button
              type="button"
              onClick={() => setNotice("")}
              aria-label="Tutup notifikasi"
              className="text-[#705415]"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* PREVIEW */}

        {previewMode ? (
          <section className="rounded-xl border border-[#E9EBF5] bg-white p-5 text-[#17213A] shadow-sm sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-[#0101B7]">
                  PREVIEW FORMULIR
                </span>

                <h2 className="mt-1 text-xl font-bold text-[#17213A]">
                  {formTitle}
                </h2>

                <p className="mt-1 text-xs text-[#68748A]">
                  {group}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPreviewMode(false)}
                className="rounded-lg bg-[#0101B7] px-4 py-2 text-xs font-semibold text-white"
              >
                Kembali ke Editor
              </button>
            </div>

            {fields.map((field, index) => {
              if (
                field.condition &&
                previewAnswers[
                  field.condition.sourceFieldId
                ] !== field.condition.targetValue
              ) {
                return null;
              }

              return renderPreviewField(field, index);
            })}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() =>
                  setNotice(
                    "Simulasi preview selesai. Pengiriman jawaban belum terhubung ke API."
                  )
                }
                className="rounded-lg bg-[#0101B7] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Kirim
              </button>
            </div>
          </section>
        ) : (
          /* EDITOR */

          <div className="space-y-5 overflow-visible">
            {fields.map((field, index) => {
              const isActive =
                activeFieldId === field.id;

              return (
                <div
                  key={field.id}
                  onClick={() =>
                    setActiveFieldId(field.id)
                  }
                  onFocusCapture={() =>
                    setActiveFieldId(field.id)
                  }
                  className={`relative rounded-xl transition ${
                    isActive
                      ? "z-20 ring-2 ring-[#0101B7]/15"
                      : "z-0"
                  }`}
                >
                  {/* QUESTION LABEL */}

                  <div className="mb-2 flex items-center justify-between px-1">
                    <span className="text-[11px] font-semibold uppercase text-[#68748A]">
                      {field.type === "title"
                        ? "JUDUL BAGIAN"
                        : `PERTANYAAN ${index + 1}`}
                    </span>

                    {field.type !== "title" && (
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={(e) => {
                            e.stopPropagation();
                            moveField(field.id, -1);
                          }}
                          className="rounded p-1 text-[#68748A] disabled:opacity-30"
                          title="Pindah ke atas"
                        >
                          <ArrowUp size={15} />
                        </button>

                        <button
                          type="button"
                          disabled={index === fields.length - 1}
                          onClick={(e) => {
                            e.stopPropagation();
                            moveField(field.id, 1);
                          }}
                          className="rounded p-1 text-[#68748A] disabled:opacity-30"
                          title="Pindah ke bawah"
                        >
                          <ArrowDown size={15} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* CONDITIONAL BADGE */}

                  {field.condition && (
                    <div className="mb-2 flex items-center gap-2 rounded-lg border border-[#B9DFF5] bg-[#E9F6FF] px-3 py-2 text-xs text-[#174A70]">
                      <GitBranch size={15} />

                      <span>
                        Muncul jika{" "}
                        <strong>
                          {field.condition.sourceInput}
                        </strong>
                        {" = "}
                        <strong>
                          {field.condition.targetValue}
                        </strong>
                      </span>
                    </div>
                  )}

                  {/* FIELD CARD */}

                  <FieldTypeChangeContext.Provider
                    value={(selection) =>
                      changeFieldType(field.id, selection)
                    }
                  >
                    {renderField(field, index)}
                  </FieldTypeChangeContext.Provider>

                  {/* ACTIVE TOOLBAR */}

                  {isActive && (
                    <>
                      <div
                        className="absolute -right-[66px] top-5 z-30 hidden flex-col items-center gap-1 rounded-2xl bg-white p-2 shadow-lg lg:flex"
                        onClick={(e) =>
                          e.stopPropagation()
                        }
                      >
                        {renderToolbarButtons()}
                      </div>

                      <div className="mt-2 flex justify-end lg:hidden">
                        <div className="flex items-center gap-1 rounded-xl bg-white p-2 shadow-md">
                          {renderToolbarButtons()}
                        </div>
                      </div>
                    </>
                  )}

                  {/* ADD FIELD MENU */}

                  {isActive && showAddMenu && (
                    <>
                      <button
                        type="button"
                        aria-label="Tutup menu tambah field"
                        className="fixed inset-0 z-40 cursor-default"
                        onClick={() =>
                          setShowAddMenu(false)
                        }
                      />

                      <div
                        className="absolute right-0 top-14 z-50 w-[min(320px,calc(100vw-32px))] rounded-xl border border-[#E5E7F2] bg-white p-2 text-[#17213A] shadow-2xl lg:right-[-350px] lg:top-0"
                        onClick={(e) =>
                          e.stopPropagation()
                        }
                      >
                        <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#68748A]">
                          Tambahkan Pertanyaan
                        </p>

                        {MENU_OPTIONS.map((option) => (
                          <button
                            key={option.type}
                            type="button"
                            onClick={() =>
                              insertField(option.type)
                            }
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left hover:bg-[#F2F7FF]"
                          >
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F2F7FF] text-sm font-bold text-[#0101B7]">
                              {option.icon}
                            </span>

                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-semibold text-[#17213A]">
                                {option.label}
                              </span>

                              <span className="block text-xs text-[#68748A]">
                                {option.description}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* FOOTER */}

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#E1E6F0] pt-5">
          <p className="text-xs text-[#68748A]">
            {fields.length} field dalam formulir ini
          </p>

          <button
            type="button"
            onClick={() => {
              setFields([]);
              setActiveFieldId(null);
              setPreviewAnswers({});
              setPreviewTables({});
            }}
            className="text-xs font-medium text-red-600 hover:text-red-700"
          >
            Hapus Semua Field
          </button>
        </div>
      </div>

      {/* LOGIC MODAL */}

      <LogicModal
        open={logicOpen}
        onClose={closeLogic}
        onSave={saveLogic}
        sourceOptions={logicSourceOptions}
        targetOptions={logicTargetOptions}
      />
    </main>
  );
}