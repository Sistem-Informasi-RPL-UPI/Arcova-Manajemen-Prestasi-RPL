
"use client";

import { useState } from "react";
import type { CategoryField } from "@/types/manage";
import { Plus, Trash2 } from "lucide-react";

interface TableDataFieldProps {
  name: string;
  config: CategoryField;
  onChange?: (value: Record<string, string>[]) => void;
}

export default function TableDataField({
  name,
  config,
  onChange,
}: TableDataFieldProps) {
  const columns = Object.entries(config.column ?? {});

  const [rows, setRows] = useState<Record<string, string>[]>([{}]);

  function updateRows(newRows: Record<string, string>[]) {
    setRows(newRows);
    onChange?.(newRows);
  }

  function handleChange(
    rowIndex: number,
    columnName: string,
    value: string
  ) {
    const newRows = rows.map((row, index) =>
      index === rowIndex
        ? { ...row, [columnName]: value }
        : row
    );

    updateRows(newRows);
  }

  function addRow() {
    updateRows([...rows, {}]);
  }

  function removeRow(index: number) {
    updateRows(rows.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold text-slate-700">
            {name}
          </h4>
          <p className="mt-1 text-[10px] text-slate-400">
            Tambahkan data {config.matchTo} di bawah ini.
          </p>
        </div>

        <button
          type="button"
          onClick={addRow}
          className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#1006C9] hover:bg-blue-100"
        >
          <Plus size={14} />
          Tambah Baris
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[450px] text-left text-xs">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              {columns.map(([columnName]) => (
                <th key={columnName} className="px-4 py-3">
                  {columnName}
                </th>
              ))}
              <th className="px-4 py-3 text-center">Aksi</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {columns.map(([columnName, columnConfig]) => (
                  <td key={columnName} className="px-4 py-3">
                    {columnConfig.type === "enum" ? (
                      <select
                        value={row[columnName] ?? ""}
                        onChange={(e) =>
                          handleChange(rowIndex, columnName, e.target.value)
                        }
                         className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-700 outline-none focus:border-[#1006C9] focus:ring-1 focus:ring-[#1006C9]"
                      >
                        <option value="">Pilih {columnName}</option>
                        {columnConfig.value?.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={row[columnName] ?? ""}
                        onChange={(e) =>
                          handleChange(rowIndex, columnName, e.target.value)
                        }
                        placeholder={`Masukkan ${columnName}`}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-700 outline-none focus:border-[#1006C9] focus:ring-1 focus:ring-[#1006C9]"
                      />
                    )}
                  </td>
                ))}

                <td className="px-4 py-3 text-center">
                  <button
                    type="button"
                    onClick={() => removeRow(rowIndex)}
                    disabled={rows.length === 1}
                    className="rounded-lg bg-red-50 p-2 text-red-500 hover:bg-red-100 disabled:opacity-30"
                    title="Hapus baris"
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
