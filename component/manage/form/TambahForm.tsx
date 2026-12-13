"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Loader2 } from "lucide-react";
import DynamicForm from "./DynamicForm";
import type { Category } from "@/types/manage";
import {
  hitungPoin,
  isVisible,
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
  currentUser?: { nim: string; nama: string };
  onBack: () => void;
  onSuccess: (poin: number, isEdit: boolean) => void | Promise<void>;
  /** Ada = mode edit (form yang sama dengan tambah, terisi data lama). */
  initial?: { id: string; data: Record<string, unknown> };
}

function isMahasiswaTable(def: Category["format"][string]): boolean {
  return (
    def.questionType === "table_data" &&
    (def.matchTo === "mahasiswa" ||
      Object.keys(def.column ?? {}).some((c) => c.toUpperCase() === "NIM"))
  );
}

/** Isi baris pertama tabel mahasiswa dengan NIM currentUser (kolom lain/posisi dibiarkan kosong). */
function isiDefaultMahasiswa(
  format: FormFormat,
  currentUser?: { nim: string; nama: string },
): FormValues {
  if (!currentUser?.nim) return {};
  const out: FormValues = {};
  for (const [nama, def] of Object.entries(format)) {
    if (isMahasiswaTable(def)) {
      const nimCol = Object.keys(def.column ?? {}).find((c) => c.toUpperCase() === "NIM") ?? "NIM";
      out[nama] = [{ [nimCol]: currentUser.nim }];
    }
  }
  return out;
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

export default function TambahForm({ category, currentUser, onBack, onSuccess, initial }: TambahFormProps) {
  const format = category.format as unknown as FormFormat;
  const isEdit = !!initial;
  const [values, setValues] = useState<FormValues>(() =>
    initial ? isiAwal(format, initial.data) : isiDefaultMahasiswa(format, currentUser),
  );
  // Field upload yang sudah punya file tersimpan (tidak wajib upload ulang saat edit).
  const fileLamaUrls: Record<string, string> = {};
  if (initial) {
    for (const [n, d] of Object.entries(format)) {
      const val = initial.data[n];
      if (d.questionType === "upload" && typeof val === "string" && val.trim() !== "") {
        fileLamaUrls[n] = val;
      }
    }
  }
  const fileLama = new Set(Object.keys(fileLamaUrls));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [menyimpan, setMenyimpan] = useState(false);
  const [errorServer, setErrorServer] = useState("");
  const [cekNim, setCekNim] = useState<Record<string, boolean>>({});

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

  const nims = Array.from(
    new Set(
      Object.entries(format)
        .filter(([, d]) => isMahasiswaTable(d) && isVisible(d, bersih))
        .flatMap(([n, d]) => {
          const nimCol = Object.keys(d.column ?? {}).find((c) => c.toUpperCase() === "NIM") ?? "NIM";
          return barisTerisi(bersih[n]).map((r) => (r[nimCol] ?? "").trim());
        })
        .filter((nim) => nim.length > 6),
    ),
  );
  const kunciNim = nims.join(",");

  useEffect(() => {
    if (!kunciNim) return;
    const pending = nims.filter((nim) => !(nim in cekNim));
    if (pending.length === 0) return;

    const c = new AbortController();
    const timer = setTimeout(async () => {
      const results = await Promise.all(
        pending.map(async (nim) => {
          try {
            const res = await fetch(`/api/mahasiswa?nim=${encodeURIComponent(nim)}`, { signal: c.signal });
            const json = (await res.json()) as { success?: boolean; data?: unknown };
            return [nim, Boolean(res.ok && json.success && json.data)] as const;
          } catch {
            return null;
          }
        }),
      );
      if (c.signal.aborted) return;
      setCekNim((prev) => {
        const next = { ...prev };
        for (const entry of results) {
          if (entry) next[entry[0]] = entry[1];
        }
        return next;
      });
    }, 300);

    return () => {
      clearTimeout(timer);
      c.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunciNim]);

  /** Validasi di browser lalu langsung kirim ke API (multipart). */
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (menyimpan) return;
    const err = validasiForm(format, bersih, new Set([...namaFile, ...fileLama]));
    setErrors(err);
    if (Object.keys(err).length > 0) {
      document.getElementById(`f-${Object.keys(err)[0]}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setErrorServer("");
    await simpan();
  }

  /** Kirim ke API (multipart). Server memvalidasi dan menghitung ulang poin. */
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
        }
        throw new Error(json.message || json.error || "Gagal menyimpan.");
      }
      await onSuccess(json.data.poin, isEdit);
    } catch (err) {
      setErrorServer(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setMenyimpan(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1280px]">
      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          {/* Kolom Kiri: Form yang di-scroll */}
          <div className="space-y-5">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#2032B5] text-2xl text-white">✥</div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#2032B5]">{isEdit ? "Formulir Edit Data" : "Formulir Tambah Data"}</p>
                  <h1 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">{category.title}</h1>
                </div>
              </div>
              <div className="mt-5 flex gap-3 rounded-lg border-l-[3px] border-[#2032B5] bg-blue-50/70 p-4">
                <span className="font-bold text-[#2032B5]">ⓘ</span>
                <p className="text-xs leading-5 text-slate-600">
                  Lengkapi seluruh informasi dan dokumen sesuai ketentuan kategori yang dipilih. Poin dihitung otomatis
                  dari pilihan Anda.
                </p>
              </div>
            </section>

            <DynamicForm
              format={category.format}
              values={values}
              errors={errors}
              onChange={ubah}
              fileLama={fileLama}
              fileLamaUrls={fileLamaUrls}
            />
          </div>

          {/* Kolom Kanan: Panel Ringkasan & Aksi (selalu sticky di bawah Header h-20) */}
          <aside className="lg:sticky lg:top-24">
            <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:max-h-[calc(100vh-7.5rem)]">
              <div className="border-b border-slate-100 p-5">
                <h2 className="text-base font-bold text-slate-900">Ringkasan Data</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Setelah disimpan, poin langsung ditambahkan ke total poin Anda.
                </p>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-5 text-sm">
                {Object.entries(format).map(([name, def]) => {
                  if (!isVisible(def, bersih)) return null;
                  const v = bersih[name];
                  if (def.questionType === "table_data") {
                    const rows = barisTerisi(v);
                    return (
                      <div key={name}>
                        <p className="text-xs font-bold text-slate-700">{name}</p>
                        {rows.length === 0 ? (
                          <p className="mt-1 text-xs text-slate-400">Tidak diisi</p>
                        ) : (
                          <ul className="mt-1 space-y-1">
                            {rows.map((r: TableRow, i) => (
                              <li key={i} className="flex flex-wrap items-center gap-2 text-xs text-slate-700">
                                <span>{Object.values(r).join(" · ")}</span>
                                {isMahasiswaTable(def) &&
                                  r.NIM &&
                                  r.NIM.trim().length > 6 &&
                                  r.NIM.trim() in cekNim && (
                                    <span
                                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                        cekNim[r.NIM.trim()]
                                          ? "bg-emerald-100 text-emerald-800"
                                          : "bg-amber-100 text-amber-800"
                                      }`}
                                    >
                                      {cekNim[r.NIM.trim()] ? "Terdaftar" : "Belum terdaftar di sistem"}
                                    </span>
                                  )}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  }
                  return (
                    <div key={name}>
                      <p className="text-xs font-bold text-slate-700">{name}</p>
                      <p className="mt-1 break-words text-xs text-slate-700">
                        {v instanceof File
                          ? `${v.name} (${(v.size / 1024).toFixed(1)} KB)`
                          : def.questionType === "upload" && fileLama.has(name)
                            ? "Berkas tersimpan sebelumnya"
                            : typeof v === "string" && v
                              ? v
                              : "-"}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-4 border-t border-slate-100 bg-white p-5">
                <div className="rounded-xl bg-[#F2F7FF] p-4">
                  <p className="text-xs text-slate-500">Perkiraan poin yang diperoleh</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#2032B5]">
                    {poin.ok ? `${poin.poin} Poin` : "-"}
                  </p>
                  {!poin.ok && <p className="mt-1 text-xs text-amber-700">{poin.alasan}</p>}
                </div>

                {Object.keys(errors).length > 0 && (
                  <p className="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-700">
                    Ada {Object.keys(errors).length} isian yang perlu diperbaiki.
                  </p>
                )}

                {errorServer && (
                  <p className="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-700">{errorServer}</p>
                )}

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={onBack}
                    disabled={menyimpan}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={menyimpan}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2032B5] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {menyimpan && <Loader2 size={16} className="animate-spin" />}
                    {menyimpan ? "Menyimpan..." : "Simpan"}
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </form>
    </div>
  );
}
