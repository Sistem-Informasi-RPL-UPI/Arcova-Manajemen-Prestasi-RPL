"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { CategoryField } from "@/types/manage";
import type { TableRow } from "@/lib/form/points";

interface Props {
  name: string;
  config: CategoryField;
  rows: TableRow[];
  onChange: (rows: TableRow[]) => void;
  error?: string;
}

type LookupState =
  | { status: "loading" }
  | { status: "found"; name: string }
  | { status: "not_found" };

const cell =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-700 outline-none focus:border-[#2032B5] focus:ring-1 focus:ring-[#2032B5]";

/** Tabel isian (peserta mahasiswa / dosen pembimbing). Terkontrol penuh oleh form induk. */
export default function TableDataField({ name, config, rows, onChange, error }: Props) {
  const columns = Object.entries(config.column ?? {});
  const tampil = rows.length > 0 ? rows : [{}];

  // Cek kolom pada config: jika ada kolom NIM otomatis merupakan mahasiswa, jika NIP maka dosen.
  const nimColumn = columns.find(([col]) => col.toUpperCase() === "NIM")?.[0];
  const nipColumn = columns.find(([col]) => col.toUpperCase() === "NIP")?.[0];
  const isMahasiswa = Boolean(nimColumn);
  const identifierColumn = nimColumn ?? nipColumn ?? null;
  const minIdentifierLength = isMahasiswa ? 7 : 18;

  const label = isMahasiswa
    ? "mahasiswa (NIM 7 sampai 10 digit)"
    : "dosen (NIP minimal 18 digit)";

  const [lookupMap, setLookupMap] = useState<Record<string, LookupState>>({});

  // Ambil seluruh identifier unik yang memenuhi panjang minimal dan belum di-cache.
  const identifiers = Array.from(
    new Set(
      identifierColumn
        ? tampil
            .map((r) => (r[identifierColumn] ?? "").trim())
            .filter((val) => val.length >= minIdentifierLength)
        : [],
    ),
  );

  useEffect(() => {
    if (!identifierColumn || identifiers.length === 0) return;

    const pending = identifiers.filter((id) => !(id in lookupMap));
    if (pending.length === 0) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLookupMap((prev) => {
        const next = { ...prev };
        for (const id of pending) {
          next[id] = { status: "loading" };
        }
        return next;
      });

      await Promise.all(
        pending.map(async (id) => {
          try {
            const url = isMahasiswa
              ? `/api/mahasiswa?nim=${encodeURIComponent(id)}`
              : `/api/dosen?nip=${encodeURIComponent(id)}`;
            const res = await fetch(url, { signal: controller.signal });
            const json = (await res.json()) as {
              success?: boolean;
              data?: { full_name?: string };
            };

            if (controller.signal.aborted) return;

            setLookupMap((prev) => ({
              ...prev,
              [id]:
                res.ok && json.success && json.data?.full_name
                  ? { status: "found", name: json.data.full_name }
                  : { status: "not_found" },
            }));
          } catch (err) {
            if ((err as Error).name !== "AbortError") {
              setLookupMap((prev) => ({
                ...prev,
                [id]: { status: "not_found" },
              }));
            }
          }
        }),
      );
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [identifierColumn, isMahasiswa, identifiers.join(",")]);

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
          className="flex shrink-0 items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#2032B5] hover:bg-blue-100"
        >
          <Plus size={14} />
          Tambah Baris
        </button>
      </div>

      <div className={`overflow-x-auto rounded-xl border ${error ? "border-red-400" : "border-slate-200"}`}>
        <table className="w-full min-w-[540px] text-left text-xs">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="w-10 px-3 py-3">No</th>
              {identifierColumn && <th className="px-4 py-3">Nama Lengkap</th>}
              {columns.map(([c]) => (
                <th key={c} className="px-4 py-3">
                  {c}
                </th>
              ))}
              <th className="px-4 py-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tampil.map((row, i) => {
              const idValue = identifierColumn ? (row[identifierColumn] ?? "").trim() : "";
              const lookup = idValue.length >= minIdentifierLength ? lookupMap[idValue] : undefined;

              let namaDisplay = "";
              if (lookup?.status === "loading") namaDisplay = "Mencari...";
              else if (lookup?.status === "found") namaDisplay = lookup.name;
              else if (lookup?.status === "not_found") namaDisplay = "Tidak ditemukan";

              return (
                <tr key={i}>
                  <td className="px-3 py-3 text-slate-400">{i + 1}</td>
                   {identifierColumn && (
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        readOnly
                        tabIndex={-1}
                        value={namaDisplay}
                        placeholder="Otomatis terisi"
                        className={`w-full cursor-default rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 outline-none ${
                          lookup?.status === "not_found"
                            ? "font-medium text-red-500"
                            : "text-slate-600"
                        }`}
                      />
                    </td>
                  )}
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
                          maxLength={c === "NIP" ? 20 : c === "NIM" ? 10 : 100}
                          value={row[c] ?? ""}
                          onChange={(e) =>
                            ubah(i, c, c === "NIM" || c === "NIP" ? e.target.value.replace(/\D/g, "") : e.target.value)
                          }
                          placeholder={`Masukkan ${c}`}
                          className={cell}
                        />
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
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
