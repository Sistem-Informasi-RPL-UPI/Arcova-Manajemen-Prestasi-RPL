
"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { categoryData } from "@/Data/manage/data";

interface TableProps {
  selectedCategory: number;
}

interface Column {
  key: string;
  label: string;
  align?: "left" | "center";
}

const tableColumns: Record<number, Column[]> = {
  1: [
    { key: "no", label: "No", align: "center" },
    { key: "name", label: "Nama Sertifikat" },
    { key: "institution", label: "Nama Lembaga" },
    { key: "date", label: "Tanggal Sertifikasi", align: "center" },
    { key: "points", label: "Kalkulasi Poin", align: "center" },
  ],
  2: [
    { key: "no", label: "No", align: "center" },
    { key: "name", label: "Nama Kegiatan" },
    { key: "institution", label: "Instansi" },
    { key: "role", label: "Peran" },
    { key: "date", label: "Periode", align: "center" },
    { key: "points", label: "Kalkulasi Poin", align: "center" },
  ],
  3: [
    { key: "no", label: "No", align: "center" },
    { key: "name", label: "Nama Organisasi" },
    { key: "role", label: "Jabatan" },
    { key: "level", label: "Tingkat" },
    { key: "date", label: "Periode", align: "center" },
    { key: "points", label: "Kalkulasi Poin", align: "center" },
  ],
  4: [
    { key: "no", label: "No", align: "center" },
    { key: "name", label: "Nama Pelatihan" },
    { key: "institution", label: "Penyelenggara" },
    { key: "date", label: "Tanggal", align: "center" },
    { key: "duration", label: "Durasi", align: "center" },
    { key: "points", label: "Kalkulasi Poin", align: "center" },
  ],
  5: [
    { key: "no", label: "No", align: "center" },
    { key: "name", label: "Nama Kompetisi" },
    { key: "institution", label: "Penyelenggara" },
    { key: "level", label: "Tingkat", align: "center" },
    { key: "achievement", label: "Prestasi" },
    { key: "points", label: "Kalkulasi Poin", align: "center" },
  ],
};

export default function Table({ selectedCategory }: TableProps) {
  const columns = tableColumns[selectedCategory] ?? [];
  const data = (categoryData[selectedCategory] ?? []) as Record<
    string,
    string | number
  >[];

  const [showDelete, setShowDelete] = useState(false);
  const [selectedItem, setSelectedItem] = useState<
    Record<string, string | number> | null
  >(null);

  function handleDelete(item: Record<string, string | number>) {
    setSelectedItem(item);
    setShowDelete(true);
  }

  return (
    <>
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[850px] border-collapse text-left">
          <thead className="bg-slate-100 text-[11px] font-semibold uppercase text-slate-600">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`px-6 py-4 ${
                    column.align === "center" ? "text-center" : ""
                  }`}
                >
                  {column.label}
                </th>
              ))}
              <th className="px-6 py-4 text-center">Aksi</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs text-slate-800">
            {data.length > 0 ? (
              data.map((item, index) => (
                <tr key={String(item.no ?? index)} className="hover:bg-slate-50">
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`px-6 py-6 ${
                        column.align === "center" ? "text-center" : ""
                      } ${
                        column.key === "points"
                          ? "font-bold text-[#1006C9]"
                          : ""
                      }`}
                    >
                      {column.key === "points"
                        ? `${item[column.key] ?? "-"} Poin`
                        : item[column.key] ?? "-"}
                    </td>
                  ))}

                  <td className="px-6 py-6">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        title="Edit"
                        onClick={() =>
                          alert("Fungsi edit akan dihubungkan berikutnya.")
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        title="Hapus"
                        onClick={() => handleDelete(item)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-500 transition hover:bg-red-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length + 1}
                  className="px-6 py-10 text-center text-slate-400"
                >
                  Belum ada data pada kategori ini.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showDelete && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
              <Trash2 size={22} />
            </div>

            <h3 className="mt-4 text-center text-base font-bold text-slate-900">
              Hapus Data?
            </h3>

            <p className="mt-2 text-center text-sm text-slate-500">
              Apakah kamu yakin ingin menghapus data ini?
              Data yang dihapus tidak dapat dikembalikan.
            </p>

            <p className="mt-3 text-center text-sm font-semibold text-slate-700">
              {selectedItem.name}
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowDelete(false);
                  setSelectedItem(null);
                }}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowDelete(false);
                  setSelectedItem(null);
                }}
                className="flex-1 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
