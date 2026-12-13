"use client";

import FormField from "./FormField";
import type { CategoryField } from "@/types/manage";
import { isVisible, type FieldValue, type FormValues } from "@/lib/form/points";

interface DynamicFormProps {
  format: Record<string, CategoryField>;
  values: FormValues;
  errors: Record<string, string>;
  onChange: (name: string, value: FieldValue) => void;
  /** Nama field upload yang sudah punya file tersimpan (mode edit). */
  fileLama?: Set<string>;
  fileLamaUrls?: Record<string, string>;
}

const QUESTION_TYPE_ORDER: Record<string, number> = {
  input_text: 1,
  dropdown: 2,
  table_data: 3,
  upload: 4,
};

/**
 * Menggambar field sesuai `format` kategori dari database. Seluruh nilai disimpan di form induk
 * (terkontrol), field yang bergantung pada `showConditional` muncul atau hilang otomatis.
 */
export default function DynamicForm({ format, values, errors, onChange, fileLama, fileLamaUrls }: DynamicFormProps) {
  const orderedFields = Object.entries(format).sort(([, a], [, b]) => {
    const typeDiff =
      (QUESTION_TYPE_ORDER[a.questionType] ?? Number.MAX_SAFE_INTEGER) -
      (QUESTION_TYPE_ORDER[b.questionType] ?? Number.MAX_SAFE_INTEGER);
    if (typeDiff !== 0) return typeDiff;

    return (
      (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER)
    );
  });

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="mb-5">
        <h3 className="text-sm font-bold text-slate-900">Informasi Pengalaman Belajar</h3>
        <p className="mt-1 text-xs text-slate-400">Lengkapi informasi sesuai kategori yang dipilih.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {orderedFields.map(([name, config]) => {
          if (!isVisible(config, values)) return null;
          const lebar = config.questionType === "upload" || config.questionType === "table_data";
          return (
            <div key={name} className={lebar ? "md:col-span-2" : ""}>
              <FormField
                name={name}
                config={config}
                value={values[name]}
                error={errors[name]}
                onChange={onChange}
                adaFileLama={fileLama?.has(name) || Boolean(fileLamaUrls?.[name])}
                existingFileUrl={fileLamaUrls?.[name]}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
