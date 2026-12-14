
"use client";

import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { InlineRowsSkeleton } from "../Skeletons";

interface TableProps {
  selectedCategory: string;
  refreshKey?: number;
  onDeleted: () => void | Promise<void>;
  onEdit: (item: Achievement) => void;
}

interface CategoryFormat {
  questionType: string;
  showInTable?: boolean;
  payload?: {
    value: string;
    poin?: number;
  }[];
}

export interface Achievement {
  id: string;
  poin: number;
  identifierMonth: string;
  data: Record<string, unknown>;
  createdAt: string;
}

interface TableResponse {
  success: boolean;
  message: string;
  data: {
    category: {
      id: string;
      title: string;
      format: Record<string, CategoryFormat>;
    };
    achievements: Achievement[];
  };
}

export default function Table({
  selectedCategory,
  refreshKey = 0,
  onDeleted,
  onEdit,
}: TableProps) {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [format, setFormat] = useState<Record<string, CategoryFormat>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showDelete, setShowDelete] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Achievement | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    if (!selectedCategory) return;

    const controller = new AbortController();

    async function fetchAchievements() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/achievements?categoryId=${selectedCategory}`,
          { signal: controller.signal }
        );

        const result: TableResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Gagal mengambil data.");
        }

        setAchievements(result.data.achievements);
        setFormat(result.data.category.format);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchAchievements();

    return () => controller.abort();
  }, [selectedCategory, refreshKey]);

  const columns = Object.entries(format)
    .filter(([, config]) => config.showInTable === true)
    .map(([key]) => key);

  function handleDelete(item: Achievement) {
    setSelectedItem(item);
    setDeleteError("");
    setShowDelete(true);
  }

  async function confirmDelete() {
    if (!selectedItem || deleting) return;

    try {
      setDeleting(true);
      setDeleteError("");

      const response = await fetch(
        `/api/achievements/${selectedItem.id}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal menghapus prestasi.");
      }

      setAchievements((prev) =>
        prev.filter((item) => item.id !== selectedItem.id)
      );

      setShowDelete(false);
      setSelectedItem(null);

      // Memperbarui jumlah data pada card kategori.
      await onDeleted();

    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    } finally {
      setDeleting(false);
    }
  }

  function formatValue(value: unknown): string {
    if (value === null || value === undefined || value === "") {
      return "-";
    }

    if (typeof value === "object") {
      return JSON.stringify(value);
    }

    return String(value);
  }

  return (
    <>
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[850px] border-collapse text-left">
          <thead className="bg-slate-100 text-[11px] font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-6 py-4 text-center">No</th>

              {columns.map((column) => (
                <th key={column} className="px-6 py-4">
                  {column}
                </th>
              ))}

              <th className="px-6 py-4 text-center">
                Kalkulasi Poin
              </th>

              <th className="px-6 py-4 text-center">Aksi</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs text-slate-800">
            {loading ? (
              <tr>
                <td colSpan={columns.length + 3} className="px-4 py-3">
                  <InlineRowsSkeleton rows={3} />
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td
                  colSpan={columns.length + 3}
                  className="px-6 py-10 text-center text-red-500"
                >
                  {error}
                </td>
              </tr>
            ) : achievements.length > 0 ? (
              achievements.map((item, index) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-6 py-6 text-center">
                    {index + 1}
                  </td>

                  {columns.map((column) => (
                    <td key={column} className="px-6 py-6">
                      {formatValue(item.data[column])}
                    </td>
                  ))}

                  <td className="px-6 py-6 text-center font-bold text-[#2032B5]">
                    {item.poin} Poin
                  </td>

                  <td className="px-6 py-6">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        title="Edit"
                        onClick={() => onEdit(item)}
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
                  colSpan={columns.length + 3}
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

            {deleteError && (
              <p className="mt-3 text-center text-xs text-red-500">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => {
                  setShowDelete(false);
                  setSelectedItem(null);
                  setDeleteError("");
                }}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="flex-1 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
