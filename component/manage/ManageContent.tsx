"use client";

import { useCallback, useEffect, useState } from "react";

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
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Achievement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  async function handleBack() {
    setShowForm(false);
    setEditing(null);
    await refreshCategories();
  }

  if (showForm && selectedCategoryData) {
    return (
      <TambahForm
        category={selectedCategoryData}
        initial={editing ? { id: editing.id, data: editing.data } : undefined}
        onBack={handleBack}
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
          onTambah={() => {
            setEditing(null);
            setShowForm(true);
          }}
          onEdit={(item) => {
            setEditing(item);
            setShowForm(true);
          }}
          onDeleted={refreshCategories}
        />
      )}
    </div>
  );
}
