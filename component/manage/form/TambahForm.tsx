
"use client";

import DynamicForm from "./DynamicForm";
import { formConfigurations } from "@/Data/manage/formData";
import { saveStoredData } from "@/Data/manage/storage";

interface TambahFormProps {
  categoryId: number;
  onBack: () => void;
}

export default function TambahForm({
  categoryId,
  onBack,
}: TambahFormProps) {
  const config = formConfigurations[categoryId];

  if (!config) {
    return <p>Konfigurasi formulir tidak ditemukan.</p>;
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formElement = e.currentTarget;
    const formData = new FormData(formElement);

    const values: Record<string, string> = {};

    formData.forEach((value, key) => {
      if (value instanceof File) {
        // Untuk sementara simpan nama file saja
        values[key] = value.name;
      } else {
        values[key] = value;
      }
    });

    saveStoredData(categoryId, values);

    alert("Data berhasil disimpan!");

    onBack();
  }

  return (
    <div className="min-h-screen bg-[#F7F9FC] px-5 py-8 sm:px-8 lg:px-10">
      <main className="mx-auto max-w-[1200px] space-y-5">

        <button
          type="button"
          onClick={onBack}
          className="rounded-full border border-blue-200 bg-white px-4 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-50"
        >
          ← Kembali
        </button>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Form Header */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1006C9] text-2xl text-white">
                ✥
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#1006C9]">
                  Formulir Tambah Data
                </p>

                <h1 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                  {config.title}
                </h1>
              </div>
            </div>

            <div className="mt-5 flex gap-3 rounded-lg border-l-[3px] border-[#1006C9] bg-blue-50/70 p-4">
              <span className="font-bold text-[#1006C9]">ⓘ</span>

              <p className="text-xs leading-5 text-slate-600">
                {config.notice}
              </p>
            </div>
          </section>

          {/* Dynamic Form */}
          <DynamicForm sections={config.sections} />

          {/* Footer Form */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
            <p className="text-xs text-slate-400">
              Pastikan seluruh data dan dokumen lampiran telah diisi
              sesuai ketentuan.
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onBack}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Batal
              </button>

              <button
                type="submit"
                className="rounded-xl bg-[#1006C9] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-800"
              >
                Simpan
              </button>
            </div>
          </section>

        </form>
      </main>
    </div>
  );
}
