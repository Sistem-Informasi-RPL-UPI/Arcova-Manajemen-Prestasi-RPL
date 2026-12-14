"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, X } from "lucide-react";

import SecKategori from "@/component/manage/SecKategori";
import SecTable from "@/component/manage/SecTable";
import type { Achievement } from "@/component/manage/Table";
import TambahForm from "@/component/manage/form/TambahForm";
import DashboardHeader from "@/component/dashboard/DashboardHeader";
import { ManageSkeleton } from "@/component/Skeletons";

import type { Category } from "@/types/manage";
import type { DashboardData } from "@/types/dashboard";

export default function ManageContent({
  mahasiswa,
}: {
  mahasiswa: DashboardData["mahasiswa"];
}) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Achievement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [savedPopup, setSavedPopup] = useState<{
    poin: number;
    categoryTitle: string;
    isEdit: boolean;
  } | null>(null);

  // Mengambil ulang kategori beserta jumlah prestasinya.
  const refreshCategories = useCallback(async () => {
    try {
      const response = await fetch("/api/categories");
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal mengambil kategori.");
      }

      setCategories(result.data);

      setSelectedCategory((current) => {
        // Pertahankan kategori yang sedang dipilih jika masih tersedia.
        if (result.data.some((category: Category) => category.id === current)) {
          return current;
        }

        // Default ke kategori pertama.
        return result.data[0]?.id ?? "";
      });

      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    }
  }, []);

  const refreshAll = useCallback(async () => {
    router.refresh();
    await refreshCategories();
    setRefreshKey((k) => k + 1);
  }, [router, refreshCategories]);

  useEffect(() => {
    async function getCategories() {
      setLoading(true);
      await refreshCategories();
      setLoading(false);
    }

    getCategories();
  }, [refreshCategories]);

  const selectedCategoryData = categories.find(
    (category) => category.id === selectedCategory,
  );

  function handleBack() {
    setShowForm(false);
    setEditing(null);
  }

  async function handleSaved(poin: number, isEdit: boolean) {
    const categoryTitle = selectedCategoryData?.title ?? "";
    setShowForm(false);
    setEditing(null);
    setSavedPopup({ poin, categoryTitle, isEdit });
    await refreshAll();
  }

  if (showForm && selectedCategoryData) {
    return (
      <TambahForm
        category={selectedCategoryData}
        currentUser={{ nim: mahasiswa.nim, nama: mahasiswa.nama }}
        initial={editing ? { id: editing.id, data: editing.data } : undefined}
        onBack={handleBack}
        onSuccess={handleSaved}
      />
    );
  }

  if (loading) {
    return <ManageSkeleton />;
  }

  if (error && categories.length === 0) {
    return <div className="p-8 text-red-500">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <DashboardHeader data={mahasiswa} />

      <SecKategori
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {selectedCategoryData && (
        <SecTable
          selectedCategory={selectedCategory}
          categoryTitle={selectedCategoryData.title}
          refreshKey={refreshKey}
          onTambah={() => {
            setEditing(null);
            setShowForm(true);
          }}
          onEdit={(item) => {
            setEditing(item);
            setShowForm(true);
          }}
          onDeleted={refreshAll}
        />
      )}

      {savedPopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-xl">
            <button
              type="button"
              onClick={() => setSavedPopup(null)}
              aria-label="Tutup"
              className="absolute right-4 top-4 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={18} />
            </button>

            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 size={30} />
            </div>

            <h2 className="text-lg font-bold text-slate-900">
              {savedPopup.isEdit ? "Perubahan tersimpan" : "Prestasi tersimpan"}
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Anda memperoleh <strong className="text-[#2032B5]">{savedPopup.poin} poin</strong> dari{" "}
              {savedPopup.categoryTitle}.
            </p>

            <button
              type="button"
              onClick={() => setSavedPopup(null)}
              className="mt-6 w-full rounded-xl bg-[#2032B5] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-800"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
