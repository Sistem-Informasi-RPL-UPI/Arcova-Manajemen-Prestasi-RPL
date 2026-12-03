"use client";

import { useEffect, useState } from "react";
import type { CategoryField } from "@/types/manage";
import { useCekDosen } from "@/component/manage/form/useCekDosen";
import { barisTerisi, isVisible, type FormValues, type HasilPoin, type TableRow } from "@/lib/form/points";

interface Props {
  format: Record<string, CategoryField>;
  values: FormValues;
  poin: HasilPoin;
  menyimpan: boolean;
  errorServer: string;
  onKembali: () => void;
  onSimpan: () => void;
}

/** Ringkasan sebelum disimpan: jawaban, tabel mahasiswa/dosen, nama file, dan poin yang akan didapat. */
export default function KonfirmasiModal({ format, values, poin, menyimpan, errorServer, onKembali, onSimpan }: Props) {
  const [cek, setCek] = useState<{ terdaftar: string[]; belumTerdaftar: string[] } | null>(null);

  const nims = Object.entries(format)
    .filter(([n, d]) => d.questionType === "table_data" && d.matchTo === "mahasiswa" && isVisible(d, values))
    .flatMap(([n]) => barisTerisi(values[n]).map((r) => r.NIM))
    .filter(Boolean);
  const kunciNim = nims.join(",");

  const nipDosen = Object.entries(format)
    .filter(([, d]) => d.questionType === "table_data" && d.matchTo === "dosen" && isVisible(d, values))
    .flatMap(([n]) => barisTerisi(values[n]).map((r) => r.NIP ?? ""));
  const dosen = useCekDosen(nipDosen);

  useEffect(() => {
    if (!kunciNim) return;
    const c = new AbortController();
    fetch(`/api/mahasiswa/cek?nim=${kunciNim}`, { signal: c.signal })
      .then((r) => r.json())
      .then((j) => j.success && setCek(j.data))
      .catch(() => undefined);
    return () => c.abort();
  }, [kunciNim]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center" role="dialog" aria-modal="true">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-xl">
        <div className="border-b border-slate-100 p-5">
          <h2 className="text-base font-bold text-slate-900">Periksa Kembali Data Anda</h2>
          <p className="mt-1 text-xs text-slate-500">Setelah disimpan, poin langsung ditambahkan ke total poin Anda.</p>
        </div>

        <div className="space-y-4 overflow-y-auto p-5 text-sm">
          {Object.entries(format).map(([name, def]) => {
            if (!isVisible(def, values)) return null;
            const v = values[name];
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
                          {def.matchTo === "mahasiswa" && cek && r.NIM && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                cek.terdaftar.includes(r.NIM) ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {cek.terdaftar.includes(r.NIM) ? "Terdaftar" : "Belum terdaftar di sistem"}
                            </span>
                          )}
                          {def.matchTo === "dosen" && r.NIP && dosen[r.NIP] !== undefined && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                dosen[r.NIP] ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {dosen[r.NIP] ?? "NIP belum terdaftar di data dosen"}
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
                  {v instanceof File ? `${v.name} (${(v.size / 1024).toFixed(1)} KB)` : typeof v === "string" && v ? v : "-"}
                </p>
              </div>
            );
          })}

          <div className="rounded-xl bg-[#F2F3FF] p-4">
            <p className="text-xs text-slate-500">Poin yang akan Anda peroleh</p>
            <p className="mt-1 text-2xl font-extrabold text-[#1006C9]">{poin.ok ? `${poin.poin} Poin` : "-"}</p>
            {!poin.ok && <p className="mt-1 text-xs text-amber-700">{poin.alasan}</p>}
          </div>

          {errorServer && <p className="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-700">{errorServer}</p>}
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 p-5">
          <button
            type="button"
            onClick={onKembali}
            disabled={menyimpan}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            Ubah Data
          </button>
          <button
            type="button"
            onClick={onSimpan}
            disabled={menyimpan || !poin.ok}
            className="rounded-xl bg-[#1006C9] px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
          >
            {menyimpan ? "Menyimpan..." : "Ya, Simpan"}
          </button>
        </div>
      </div>
    </div>
  );
}
