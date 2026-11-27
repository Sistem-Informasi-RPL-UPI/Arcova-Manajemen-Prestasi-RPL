
"use client";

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
    { key: "level", label: "Tingkat" },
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

  return (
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
              <tr key={item.no ?? index} className="hover:bg-slate-50">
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

                <td className="px-6 py-6 text-center">
                  <button
                    onClick={() => alert("Form edit data akan dibuat nanti.")}
                    className="rounded-lg bg-slate-100 px-3 py-1.5 font-semibold text-[#1006C9] transition hover:bg-indigo-100"
                  >
                    Edit
                  </button>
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
  );
}
