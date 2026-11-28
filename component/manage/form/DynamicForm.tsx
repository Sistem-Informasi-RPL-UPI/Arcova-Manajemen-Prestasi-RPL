
"use client";

import { useState } from "react";
import FormField from "./FormField";
import type { CategoryField } from "@/types/manage";

interface DynamicFormProps {
  format: Record<string, CategoryField>;
  onDataChange?: (data: Record<string, unknown>) => void;
}

export default function DynamicForm({
  format,
  onDataChange,
}: DynamicFormProps) {
  const [values, setValues] = useState<Record<string, unknown>>({});

  const fields = Object.entries(format);

  function handleChange(name: string, value: unknown) {
    const updated = {
      ...values,
      [name]: value,
    };

    setValues(updated);
    onDataChange?.(updated);
  }

  function isVisible(config: CategoryField) {
    if (!config.showConditional) return true;

    return Object.entries(config.showConditional).every(
      ([fieldName, expectedValue]) =>
        values[fieldName] === expectedValue
    );
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-5">
          <h3 className="text-sm font-bold text-slate-900">
            Informasi Pengalaman Belajar
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Lengkapi informasi sesuai kategori yang dipilih.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {fields.map(([name, config]) => {
            if (!isVisible(config)) return null;

            return (
              <div
                key={name}
                className={
                  config.questionType === "upload" ||
                  config.questionType === "table_data"
                    ? "md:col-span-2"
                    : ""
                }
                onChange={(event) => {
                  const target = event.target as HTMLInputElement;

                  if (
                    target.name &&
                    config.questionType !== "table_data" &&
                    target.type !== "file"
                  ) {
                    handleChange(target.name, target.value);
                  }
                }}
              >
                <FormField
                  name={name}
                  config={config}
                  required={config.questionType !== "table_data"}
                  onTableChange={(fieldName, value) =>
                    handleChange(fieldName, value)
                  }
                  onFileChange={(fieldName, file) =>
                    handleChange(fieldName, file)
                  }
                />
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
