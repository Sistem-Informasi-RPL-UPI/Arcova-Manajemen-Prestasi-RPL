
"use client";

import { useState } from "react";
import type { CategoryField } from "@/types/manage";
import TableDataField from "./TableDataField";
import { FileText, Upload, CheckCircle2 } from "lucide-react";

interface FormFieldProps {
  name: string;
  config: CategoryField;
  required?: boolean;
  onTableChange?: (
    name: string,
    value: Record<string, string>[]
  ) => void;
  onFileChange?: (name: string, file: File | null) => void;
}

export default function FormField({
  name,
  config,
  required = true,
  onTableChange,
  onFileChange,
}: FormFieldProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#1006C9] focus:ring-1 focus:ring-[#1006C9]";

  function handleFileChange(file: File | null) {
    setSelectedFile(file);
    onFileChange?.(name, file);
  }

  return (
    <div className="space-y-2">
      {config.questionType !== "table_data" && (
        <label className="block text-xs font-bold text-slate-700">
          {name}
          {required && <span className="text-red-500"> *</span>}
        </label>
      )}

      {config.questionType === "input_text" && (
        <input
          type="text"
          name={name}
          required={required}
          className={inputClass}
          placeholder={`Masukkan ${name}`}
        />
      )}

      {config.questionType === "input_date" && (
        <input
          type="date"
          name={name}
          required={required}
          className={inputClass}
        />
      )}

      {config.questionType === "dropdown" && (
        <select
          name={name}
          required={required}
          defaultValue=""
          className={inputClass}
        >
          <option value="" disabled>
            Pilih {name}
          </option>

          {config.payload?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.value}
            </option>
          ))}
        </select>
      )}

      {config.questionType === "upload" && (
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-blue-300 bg-white px-4 py-4 transition hover:bg-blue-50">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1006C9]">
              {selectedFile ? (
                <FileText size={20} />
              ) : (
                <Upload size={20} />
              )}
            </div>

            <div className="min-w-0">
              {selectedFile ? (
                <>
                  <p className="truncate text-xs font-semibold text-slate-700">
                    {selectedFile.name}
                  </p>
                  <p className="mt-1 text-[10px] text-green-600">
                    {(selectedFile.size / 1024).toFixed(1)} KB · File berhasil dipilih
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold text-slate-700">
                    Unggah {name}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-400">
                    PDF / JPG / PNG (Maks. 5MB)
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {selectedFile && (
              <CheckCircle2 size={17} className="text-green-500" />
            )}

            <span className="rounded-lg bg-blue-50 px-3 py-2 text-[10px] font-semibold text-[#1006C9]">
              {selectedFile ? "Ganti File" : "Pilih File"}
            </span>
          </div>

          <input
            type="file"
            name={name}
            accept=".pdf,.jpg,.jpeg,.png"
            required={required}
            className="sr-only"
            onChange={(e) =>
              handleFileChange(e.target.files?.[0] ?? null)
            }
          />
        </label>
      )}

      {config.questionType === "table_data" && (
        <TableDataField
          name={name}
          config={config}
          onChange={(value) => onTableChange?.(name, value)}
        />
      )}
    </div>
  );
}
