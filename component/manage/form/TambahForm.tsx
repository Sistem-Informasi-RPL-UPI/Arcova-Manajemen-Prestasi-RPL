"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import DynamicForm from "./DynamicForm";
import KonfirmasiModal from "./KonfirmasiModal";
import type { Category } from "@/types/manage";
import {
  hitungPoin,
  pruneHidden,
  validasiForm,
  barisTerisi,
  type CalcMethod,
  type FieldValue,
  type FormFormat,
  type FormValues,
  type TableRow,
} from "@/lib/form/points";

interface TambahFormProps {
  category: Category;
  onBack: () => void;
  /** Ada = mode edit (form yang sama dengan tambah, terisi data lama). */
  initial?: { id: string; data: Record<string, unknown> };
}

/** Ubah data tersimpan jadi nilai form. File tidak diisi ulang; yang lama ditandai terpisah. */
function isiAwal(format: FormFormat, data: Record<string, unknown>): FormValues {
  const out: FormValues = {};
  for (const [nama, def] of Object.entries(format)) {
    const v = data[nama];
    if (def.questionType === "table_data" && Array.isArray(v)) out[nama] = v as TableRow[];
    else if (def.questionType !== "upload" && def.questionType !== "table_data" && typeof v === "string") out[nama] = v;
  }
  return out;
}

export default function TambahForm({ category, onBack, initial }: TambahFormProps) {
  console.log(category)
  const format = category.format as unknown as FormFormat;
  const isEdit = !!initial;
  const [values, setValues] = useState<FormValues>(() => (initial ? isiAwal(format, initial.data) : {}));
  // Field upload yang sudah punya file tersimpan (tidak wajib upload ulang saat edit).
  const fileLama = new Set(
    initial
      ? Object.entries(format)
          .filter(([n, d]) => d.questionType === "upload" && typeof initial.data[n] === "string")
          .map(([n]) => n)
      : [],
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [konfirmasi, setKonfirmasi] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);
  const [errorServer, setErrorServer] = useState("");
  const [berhasil, setBerhasil] = useState<number | null>(null);

  function ubah(name: string, value: FieldValue) {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => {
      if (!(name in e)) return e;
      const { [name]: _hapus, ...sisa } = e;
      void _hapus;
      return sisa;
    });
  }

  const bersih = pruneHidden(format, values);
  const namaFile = new Set(Object.entries(bersih).filter(([, v]) => v instanceof File).map(([n]) => n));
  const poin = hitungPoin(category.calculationMethod as CalcMethod, format, category.calculation, bersih);

  /** Langkah 1: validasi di browser, lalu tampilkan konfirmasi. */
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const err = validasiForm(format, bersih, new Set([...namaFile, ...fileLama]));
    setErrors(err);
    if (Object.keys(err).length > 0) {
      document.getElementById(`f-${Object.keys(err)[0]}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setErrorServer("");
    setKonfirmasi(true);
  }

  /** Langkah 2: kirim ke API (multipart). Server memvalidasi dan menghitung ulang poin. */
  async function simpan() {
    setMenyimpan(true);
    setErrorServer("");
    try {
      const body = new FormData();
      body.append("categoryId", category.id);
      const teks: Record<string, unknown> = {};
      for (const [n, v] of Object.entries(bersih)) {
        if (v instanceof File) body.append(`file:${n}`, v);
        else if (Array.isArray(v)) teks[n] = barisTerisi(v);
        else if (v != null) teks[n] = v;
      }
      body.append("data", JSON.stringify(teks));

      const res = await fetch(initial ? `/api/achievements/${initial.id}` : "/api/achievements", {
        method: initial ? "PUT" : "POST",
        body,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        if (json.errors) {
          setErrors(json.errors);
          setKonfirmasi(false);
        }
        throw new Error(json.message || json.error || "Gagal menyimpan.");
      }
      setBerhasil(json.data.poin);
    } catch (err) {
      setErrorServer(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setMenyimpan(false);
    }
  }

  if (berhasil !== null) {
    return (
      <div className="min-h-[60vh] bg-[#F7F9FC] px-5 py-16">
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-4xl">✓</p>
          <h1 className="mt-3 text-lg font-bold text-slate-900">{isEdit ? "Perubahan tersimpan" : "Prestasi tersimpan"}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Anda memperoleh <strong className="text-[#1006C9]">{berhasil} poin</strong> dari {category.title}.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-6 rounded-xl bg-[#1006C9] px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
          >
            Kembali ke Daftar
          </button>
        </div>
      </div>
    );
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

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1006C9] text-2xl text-white">✥</div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#1006C9]">{isEdit ? "Formulir Edit Data" : "Formulir Tambah Data"}</p>
                <h1 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">{category.title}</h1>
              </div>
            </div>
            <div className="mt-5 flex gap-3 rounded-lg border-l-[3px] border-[#1006C9] bg-blue-50/70 p-4">
              <span className="font-bold text-[#1006C9]">ⓘ</span>
              <p className="text-xs leading-5 text-slate-600">
                Lengkapi seluruh informasi dan dokumen sesuai ketentuan kategori yang dipilih. Poin dihitung otomatis
                dari pilihan Anda.
              </p>
            </div>
          </section>

          <DynamicForm format={category.format} values={values} errors={errors} onChange={ubah} fileLama={fileLama} />

          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
            <div className="text-xs text-slate-500">
              {poin.ok ? (
                <>
                  Perkiraan poin: <strong className="text-[#1006C9]">{poin.poin}</strong>
                </>
              ) : (
                "Poin akan dihitung setelah pilihan penentu poin diisi."
              )}
              {Object.keys(errors).length > 0 && (
                <span className="ml-3 font-semibold text-red-600">Ada {Object.keys(errors).length} isian yang perlu diperbaiki.</span>
              )}
            </div>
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
                Periksa & Simpan
              </button>
            </div>
          </section>
        </form>
      </main>

      {konfirmasi && (
        <KonfirmasiModal
          format={category.format}
          values={bersih}
          poin={poin}
          menyimpan={menyimpan}
          errorServer={errorServer}
          onKembali={() => setKonfirmasi(false)}
          onSimpan={simpan}
        />
      )}
    </div>
  );
}
