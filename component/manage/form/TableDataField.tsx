"use client";

import { Plus, Trash2 } from "lucide-react";
import type { CategoryField } from "@/types/manage";
import type { TableRow } from "@/lib/form/points";
import { useCekDosen } from "@/component/manage/form/useCekDosen";

interface Props {
  name: string;
  config: CategoryField;
  rows: TableRow[];
  onChange: (rows: TableRow[]) => void;
  error?: string;
}

const cell =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-700 outline-none focus:border-[#1006C9] focus:ring-1 focus:ring-[#1006C9]";

/** Tabel isian (peserta mahasiswa / dosen pembimbing). Terkontrol penuh oleh form induk. */
export default function TableDataField({ name, config, rows, onChange, error }: Props) {
  const columns = Object.entries(config.column ?? {});
  const tampil = rows.length > 0 ? rows : [{}];
  const dosen = useCekDosen(config.matchTo === "dosen" ? tampil.map((r) => r.NIP ?? "") : []);
  const label = config.matchTo === "dosen" ? "dosen (NIP 18 digit)" : "mahasiswa (NIM 7 sampai 10 digit)";

  const ubah = (i: number, kolom: string, v: string) =>
    onChange(tampil.map((r, idx) => (idx === i ? { ...r, [kolom]: v } : r)));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h4 className="text-xs font-bold text-slate-700">{name}</h4>
          <p className="mt-1 text-[10px] text-slate-400">Isi data {label}.</p>
        </div>
        <button
          type="button"
          onClick={() => onChange([...tampil, {}])}
          className="flex shrink-0 items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#1006C9] hover:bg-blue-100"
        >
          <Plus size={14} />
          Tambah Baris
        </button>
      </div>

      <div className={`overflow-x-auto rounded-xl border ${error ? "border-red-400" : "border-slate-200"}`}>
        <table className="w-full min-w-[450px] text-left text-xs">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="w-10 px-3 py-3">No</th>
              {columns.map(([c]) => (
                <th key={c} className="px-4 py-3">
                  {c}
                </th>
              ))}
              <th className="px-4 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tampil.map((row, i) => (
              <tr key={i}>
                <td className="px-3 py-3 text-slate-400">{i + 1}</td>
                {columns.map(([c, cd]) => (
                  <td key={c} className="px-4 py-3">
                    {cd.type === "enum" ? (
                      <select value={row[c] ?? ""} onChange={(e) => ubah(i, c, e.target.value)} className={cell}>
                        <option value="">Pilih {c}</option>
                        {cd.value?.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        inputMode={c === "NIM" || c === "NIP" ? "numeric" : undefined}
                        maxLength={c === "NIP" ? 18 : c === "NIM" ? 10 : 100}
                        value={row[c] ?? ""}
                        onChange={(e) =>
                          ubah(i, c, c === "NIM" || c === "NIP" ? e.target.value.replace(/\D/g, "") : e.target.value)
                        }
                        placeholder={`Masukkan ${c}`}
                        className={cell}
                      />
                    )}
                    {config.matchTo === "dosen" && c === "NIP" && (
                      <NamaDosen nip={row[c] ?? ""} nama={dosen[row[c] ?? ""]} />
                    )}
                  </td>
                ))}
                <td className="px-4 py-3 text-center">
                  <button
                    type="button"
                    onClick={() => onChange(tampil.filter((_, idx) => idx !== i))}
                    disabled={tampil.length === 1}
                    className="rounded-lg bg-red-50 p-2 text-red-500 hover:bg-red-100 disabled:opacity-30"
                    title="Hapus baris"
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Nama dosen di bawah kolom NIP: muncul otomatis setelah NIP lengkap 18 digit. */
function NamaDosen({ nip, nama }: { nip: string; nama: string | null | undefined }) {
  if (nip.length === 0 || nip.length > 18) return null;
  if (nip.length < 18) return <p className="mt-1 text-[10px] text-slate-400">{nip.length}/18 digit</p>;
  if (nama === undefined) return <p className="mt-1 text-[10px] text-slate-400">Mencari data dosen...</p>;
  if (nama === null) {
    return <p className="mt-1 text-[10px] font-semibold text-amber-700">NIP belum terdaftar di data dosen.</p>;
  }
  return (
    <p className="mt-1 text-[10px] font-semibold text-emerald-700" aria-live="polite">
      {nama}
    </p>
  );
}
