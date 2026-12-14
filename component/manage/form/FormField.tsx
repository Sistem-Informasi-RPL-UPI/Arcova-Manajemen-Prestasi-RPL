"use client";

import { useEffect, useState } from "react";
import { Eye, FileText, Upload, CheckCircle2 } from "lucide-react";
import type { CategoryField } from "@/types/manage";
import type { FieldValue, TableRow } from "@/lib/form/points";
import { EKSTENSI_FILE, MAKS_UKURAN_FILE } from "@/lib/form/points";
import TableDataField from "./TableDataField";

interface FormFieldProps {
  name: string;
  config: CategoryField;
  value: FieldValue;
  error?: string;
  onChange: (name: string, value: FieldValue) => void;
  adaFileLama?: boolean;
  existingFileUrl?: string;
}

const inputClass =
  "w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#2032B5] focus:ring-1 focus:ring-[#2032B5]";

export default function FormField({
  name,
  config,
  value,
  error,
  onChange,
  adaFileLama,
  existingFileUrl,
}: FormFieldProps) {
  const border = error ? "border-red-400" : "border-slate-200";
  const file = value instanceof File ? value : null;
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setObjectUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const previewUrl = objectUrl ?? existingFileUrl ?? null;
  const isImage = file
    ? file.type.startsWith("image/")
    : existingFileUrl
      ? /\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(existingFileUrl)
      : false;

  function pilihFile(f: File | null) {
    if (f) {
      const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
      if (!EKSTENSI_FILE.includes(ext) || f.size > MAKS_UKURAN_FILE) {
        // Biarkan UI menolak lebih awal; server tetap memeriksa ulang.
        onChange(name, null);
        alert(`"${f.name}" tidak dapat dipakai. Gunakan PDF, JPG, atau PNG dengan ukuran maksimal 5 MB.`);
        return;
      }
    }
    onChange(name, f);
  }

  return (
    <div className="space-y-2">
      {config.questionType !== "table_data" && (
        <label htmlFor={`f-${name}`} className="block text-xs font-bold text-slate-700">
          {name}
          {config.questionType === "upload" && adaFileLama ? (
            <span className="ml-1.5 font-normal text-slate-400">(Opsional jika tidak diubah)</span>
          ) : (
            <span className="text-red-500"> *</span>
          )}
        </label>
      )}

      {config.questionType === "input_text" && (
        <input
          id={`f-${name}`}
          type="text"
          value={typeof value === "string" ? value : ""}
          maxLength={200}
          onChange={(e) => onChange(name, e.target.value)}
          className={`${inputClass} ${border}`}
          placeholder={`Masukkan ${name}`}
        />
      )}

      {config.questionType === "input_date" && (
        <input
          id={`f-${name}`}
          type="date"
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(name, e.target.value)}
          className={`${inputClass} ${border}`}
        />
      )}

      {config.questionType === "dropdown" && (
        <select
          id={`f-${name}`}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(name, e.target.value)}
          className={`${inputClass} ${border}`}
        >
          <option value="" disabled>
            Pilih {name}
          </option>
          {config.payload?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.value}
            </option>
          ))}
        </select>
      )}

      {config.questionType === "upload" && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border border-dashed bg-white px-4 py-4 transition ${
            error ? "border-red-400" : "border-blue-300"
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            {previewUrl && isImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt={name}
                className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2032B5]">
                {file || adaFileLama ? <FileText size={20} /> : <Upload size={20} />}
              </div>
            )}
            <div className="min-w-0">
              {file ? (
                <>
                  <p className="truncate text-xs font-semibold text-slate-700">{file.name}</p>
                  <p className="mt-1 text-[10px] text-green-600">
                    {(file.size / 1024).toFixed(1)} KB · File berhasil dipilih
                  </p>
                </>
              ) : adaFileLama ? (
                <>
                  <p className="text-xs font-semibold text-slate-700">File sebelumnya tersimpan</p>
                  <p className="mt-1 text-[10px] text-slate-400">
                    Opsional: pilih file baru jika ingin menggantinya.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold text-slate-700">Unggah {name}</p>
                  <p className="mt-1 text-[10px] text-slate-400">PDF / JPG / PNG (Maks. 5MB)</p>
                </>
              )}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {file && <CheckCircle2 size={17} className="text-green-500" />}
            {previewUrl && (
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Preview file di halaman baru"
                aria-label={`Preview ${name}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-[#2032B5] hover:bg-blue-50 hover:text-[#2032B5]"
              >
                <Eye size={16} />
              </a>
            )}
            <label
              htmlFor={`f-${name}`}
              className="cursor-pointer rounded-lg bg-blue-50 px-3 py-2 text-[10px] font-semibold text-[#2032B5] transition hover:bg-blue-100"
            >
              {file || adaFileLama ? "Ganti File" : "Pilih File"}
            </label>
          </div>
          <input
            id={`f-${name}`}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            className="sr-only"
            onChange={(e) => pilihFile(e.target.files?.[0] ?? null)}
          />
        </div>
      )}

      {config.questionType === "table_data" && (
        <TableDataField
          name={name}
          config={config}
          rows={Array.isArray(value) ? (value as TableRow[]) : [{}]}
          onChange={(rows) => onChange(name, rows)}
          error={error}
        />
      )}

      {error && <p className="text-[11px] font-medium text-red-600">{error}</p>}
    </div>
  );
}
