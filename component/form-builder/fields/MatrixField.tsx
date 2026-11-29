
"use client";

import {
  FieldFooter,
  FieldSelect,
  FormFieldCard,
} from "../shared";

import TitleField from "./TitleField";

import type {
  MatrixColumn,
  MatrixRow,
  MatrixValues,
} from "../types";

interface MatrixFieldProps {
  title: string;
  onTitleChange: (value: string) => void;
  rows: MatrixRow[];
  columns: MatrixColumn[];
  values: MatrixValues;
  onValuesChange: (values: MatrixValues) => void;
  rowVariableLabel?: string;
  columnVariableLabel?: string;
  showInManageTable?: boolean;
  onShowInManageTableChange?: (value: boolean) => void;
  onDelete?: () => void;
}

export default function MatrixField({
  title,
  onTitleChange,
  rows,
  columns,
  values,
  onValuesChange,
  rowVariableLabel = "Lingkup Kepanitiaan",
  columnVariableLabel = "Relevansi Bidang Ilmu",
  showInManageTable = false,
  onShowInManageTableChange,
  onDelete,
}: MatrixFieldProps) {
  const updatePoint = (
    rowId: string,
    columnId: string,
    value: number
  ) => {
    onValuesChange({
      ...values,
      [rowId]: {
        ...values[rowId],
        [columnId]: value,
      },
    });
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
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <TitleField
            value={title}
            onChange={onTitleChange}
          />
        </div>

        <FieldSelect value="matrix">
          <option value="matrix">Tabel Matrix</option>
        </FieldSelect>
      </div>

      <div className="mb-3 grid gap-3 rounded-xl bg-[#F2F7FF] p-3 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-[11px] font-semibold text-[#30364B]">
            Baris (Variabel X)
          </label>

          <FieldSelect value={rowVariableLabel}>
            <option value={rowVariableLabel}>
              {rowVariableLabel}
            </option>
          </FieldSelect>
        </div>

        <div>
          <label className="mb-2 block text-[11px] font-semibold text-[#30364B]">
            Kolom (Variabel Y)
          </label>

          <FieldSelect value={columnVariableLabel}>
            <option value={columnVariableLabel}>
              {columnVariableLabel}
            </option>
          </FieldSelect>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl bg-[#F7F9FF] p-3">
        <table className="w-full min-w-[620px] border-collapse text-left text-xs text-[#17213A]">
          <thead>
            <tr className="border-b border-[#E1E7F1] text-[#626579]">
              <th className="px-2 py-3 font-semibold">
                {rowVariableLabel}
              </th>

              {columns.map((column) => (
                <th
                  key={column.id}
                  className="px-2 py-3 text-center font-semibold"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                className="border-b border-[#E8EAF2] last:border-0"
              >
                <td className="px-2 py-3 text-[#293047]">
                  {row.label}
                </td>

                {columns.map((column) => (
                  <td
                    key={column.id}
                    className="px-2 py-2"
                  >
                    <div className="mx-auto flex w-fit items-center gap-2 rounded-md bg-white px-2 py-1.5">
                      <input
                        type="number"
                        min="0"
                        value={
                          values[row.id]?.[column.id] ?? 0
                        }
                        onChange={(e) =>
                          updatePoint(
                            row.id,
                            column.id,
                            Number(e.target.value)
                          )
                        }
                        className="w-12 bg-transparent text-center font-bold text-[#0101B7] outline-none"
                      />

                      <span className="text-[10px] text-[#626579]">
                        Pts
                      </span>
                    </div>
                  </td>
                ))}
              </tr>
            ))}

            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length + 1}
                  className="px-3 py-6 text-center text-[#7D8799]"
                >
                  Belum ada data matriks.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </FormFieldCard>
  );
}