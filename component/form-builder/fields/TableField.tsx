
"use client";

import { useState } from "react";

import {
  AddButton,
  FieldFooter,
  FieldSelect,
  FormFieldCard,
} from "../shared";

import TitleField from "./TitleField";

import type {
  TableColumn,
  TableColumnType,
} from "../types";

interface TableFieldProps {
  title: string;
  onTitleChange: (value: string) => void;
  columns: TableColumn[];
  onColumnsChange: (columns: TableColumn[]) => void;
  matchTo?: string;
  showInManageTable?: boolean;
  onShowInManageTableChange?: (value: boolean) => void;
  onDelete?: () => void;
}

const columnTypes: TableColumnType[] = [
  "String",
  "Number",
  "Date",
  "Boolean",
  "Auto-Fill Readonly",
];

export default function TableField({
  title,
  onTitleChange,
  columns,
  onColumnsChange,
  matchTo = "None",
  showInManageTable = false,
  onShowInManageTableChange,
  onDelete,
}: TableFieldProps) {
  const [editingId, setEditingId] =
    useState<string | null>(null);

  const addColumn = () => {
    onColumnsChange([
      ...columns,
      {
        id: crypto.randomUUID(),
        name: "Kolom Baru",
        type: "String",
      },
    ]);
  };

  const updateColumn = (
    id: string,
    value: Partial<TableColumn>
  ) => {
    onColumnsChange(
      columns.map((column) =>
        column.id === id
          ? { ...column, ...value }
          : column
      )
    );
  };

  const removeColumn = (id: string) => {
    onColumnsChange(
      columns.filter((column) => column.id !== id)
    );
  };

  return (
    <FormFieldCard
      footer={
        <FieldFooter
          showInManageTable={showInManageTable}
          onShowInManageTableChange={onShowInManageTableChange}
          onDelete={onDelete}
        />
      }
    >
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <TitleField
            value={title}
            onChange={onTitleChange}
          />
        </div>

        <FieldSelect value="table">
          <option value="table">Tabel Data</option>
        </FieldSelect>
      </div>

      {matchTo !== "None" && (
        <div className="mb-3 inline-flex rounded-full bg-[#E8F3FF] px-2.5 py-1 text-[11px] font-semibold text-[#174A70]">
          ↪ Match to: {matchTo}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl bg-[#F7F9FF] p-3">
        <table className="w-full min-w-[550px] text-left text-xs text-[#17213A]">
          <thead>
            <tr className="border-b border-[#E1E7F1] text-[10px] font-semibold uppercase text-[#626579]">
              <th className="px-2 py-3">
                Nama Kolom (Field Name)
              </th>
              <th className="px-2 py-3">
                Tipe Input / Sumber Data
              </th>
              <th className="px-2 py-3 text-right">
                Aksi
              </th>
            </tr>
          </thead>

          <tbody>
            {columns.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="px-2 py-6 text-center text-[#7D8799]"
                >
                  Belum ada kolom tabel.
                </td>
              </tr>
            )}

            {columns.map((column) => (
              <tr
                key={column.id}
                className="border-b border-[#E8EAF2] last:border-0"
              >
                <td className="px-2 py-3">
                  {editingId === column.id ? (
                    <input
                      autoFocus
                      value={column.name}
                      onChange={(e) =>
                        updateColumn(column.id, {
                          name: e.target.value,
                        })
                      }
                      onBlur={() => setEditingId(null)}
                      className="w-full rounded bg-white px-2 py-1 text-[#17213A] outline-none"
                    />
                  ) : (
                    <span className="text-[#293047]">
                      {column.name}
                    </span>
                  )}
                </td>

                <td className="px-2 py-3">
                  <select
                    value={column.type}
                    onChange={(e) =>
                      updateColumn(column.id, {
                        type: e.target.value as TableColumnType,
                      })
                    }
                    className="rounded-md bg-[#E8F0FF] px-2 py-1 text-[11px] text-[#17213A] outline-none"
                  >
                    {columnTypes.map((type) => (
                      <option
                        key={type}
                        value={type}
                        className="bg-white text-[#17213A]"
                      >
                        {type}
                      </option>
                    ))}
                  </select>
                </td>

                <td className="px-2 py-3 text-right">
                  <div className="inline-flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingId(column.id)}
                      className="text-[#68748A] hover:text-[#0101B7]"
                      title="Edit kolom"
                    >
                      ✎
                    </button>

                    <button
                      type="button"
                      onClick={() => removeColumn(column.id)}
                      className="text-[#68748A] hover:text-red-600"
                      title="Hapus kolom"
                    >
                      ×
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-3">
          <AddButton onClick={addColumn}>
            Tambah Kolom Skema Tabel
          </AddButton>
        </div>
      </div>
    </FormFieldCard>
  );
}
