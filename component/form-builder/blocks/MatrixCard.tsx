"use client";

import { Columns3, Rows3 } from "lucide-react";

import { MATRIX_VARIABLES, buildMatrix } from "../matrix-variables";
import { SelectBox, numberInputReset } from "../shared";
import type { MatrixConfig, MatrixValues } from "../types";

interface MatrixCardProps {
  matrix: MatrixConfig;
  onChange: (matrix: MatrixConfig) => void;
}

/**
 * Kartu "Tabel Matriks Perhitungan Poin". Baris dan kolom terisi otomatis
 * dari variabel yang dipilih; admin hanya mengisi angka poin.
 */
export default function MatrixCard({ matrix, onChange }: MatrixCardProps) {
  const { rows, columns, values } = matrix;

  const allVariables = Array.from(
    new Set([
      matrix.rowVariable,
      matrix.columnVariable,
      ...MATRIX_VARIABLES.map((v) => v.name),
    ])
  ).filter(Boolean);

  // Variabel yang sama tidak boleh dipakai di baris dan kolom sekaligus
  const rowOptions = allVariables.filter(
    (n) => n === matrix.rowVariable || n !== matrix.columnVariable
  );
  const columnOptions = allVariables.filter(
    (n) => n === matrix.columnVariable || n !== matrix.rowVariable
  );

  const updatePoint = (rowId: string, columnId: string, point: number) => {
    const next: MatrixValues = {
      ...values,
      [rowId]: { ...values[rowId], [columnId]: point },
    };
    onChange({ ...matrix, values: next });
  };

  return (
    <section className="rounded-2xl bg-white px-6 pb-6 pt-7 shadow-[0_2px_10px_rgba(20,20,90,0.07)]">
      <h2 className="mb-5 text-xl font-semibold text-[#131B2E]">
        Tabel Matriks Perhitungan Poin
      </h2>

      <div className="mb-4 grid gap-4 rounded-2xl bg-[#F8F8FF] p-4 md:grid-cols-2">
        <div>
          <label
            htmlFor="matrix-row-variable"
            className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#454555]"
          >
            <Rows3 className="size-4 text-[#2032B5]" aria-hidden="true" />
            Baris (Variabel X):
          </label>
          <SelectBox
            id="matrix-row-variable"
            value={matrix.rowVariable}
            onChange={(v) => onChange(buildMatrix(v, matrix.columnVariable, matrix))}
          >
            {rowOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </SelectBox>
        </div>

        <div>
          <label
            htmlFor="matrix-column-variable"
            className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#454555]"
          >
            <Columns3 className="size-4 text-[#2032B5]" aria-hidden="true" />
            Kolom (Variabel Y):
          </label>
          <SelectBox
            id="matrix-column-variable"
            value={matrix.columnVariable}
            onChange={(v) => onChange(buildMatrix(matrix.rowVariable, v, matrix))}
          >
            {columnOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </SelectBox>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-[#F8F8FF] p-4">
        <table className="w-full min-w-[560px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#ECECF8] text-xs text-[#454555]">
              <th className="px-2 py-3 font-medium">{matrix.rowVariable}</th>
              {columns.map((column) => (
                <th key={column.id} className="px-2 py-3 text-center font-medium">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="px-2 py-2 text-[15px] text-[#1C2438]">{row.label}</td>

                {columns.map((column) => (
                  <td key={column.id} className="px-2 py-1.5">
                    <div className="mx-auto flex w-fit items-center gap-3 rounded-lg bg-white px-3 py-1.5">
                      <input
                        type="number"
                        min={0}
                        value={values[row.id]?.[column.id] ?? 0}
                        onChange={(e) =>
                          updatePoint(
                            row.id,
                            column.id,
                            Math.max(0, Number(e.target.value) || 0)
                          )
                        }
                        aria-label={`Poin ${row.label} - ${column.label}`}
                        className={`w-9 bg-transparent text-center text-sm font-bold text-[#2032B5] outline-none ${numberInputReset}`}
                      />
                      <span className="text-xs text-[#3A3F55]">Pts</span>
                    </div>
                  </td>
                ))}
              </tr>
            ))}

            {(rows.length === 0 || columns.length === 0) && (
              <tr>
                <td
                  colSpan={columns.length + 1}
                  className="px-3 py-8 text-center text-sm text-[#8B8EA3]"
                >
                  Variabel ini belum punya daftar pilihan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}