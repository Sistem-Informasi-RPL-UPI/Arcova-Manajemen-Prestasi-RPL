"use client";

import { useEffect, useState } from "react";

import SecKategori from "@/component/manage/SecKategori";
import SecTable from "@/component/manage/SecTable";
import TambahForm from "@/component/manage/form/TambahForm";
import type { Category } from "@/types/manage";

export default function Manage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function getCategories() {
      try {
        const response = await fetch("/api/categories");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Gagal mengambil kategori.");
        }

        setCategories(result.data);

        if (result.data.length > 0) {
          setSelectedCategory(result.data[0].id);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
      } finally {
        setLoading(false);
      }
    }

    getCategories();
  }, []);

  const selectedCategoryData = categories.find(
    (category) => category.id === selectedCategory,
  );

  // Pemetaan form lama hanya untuk kategori yang konfigurasinya cocok.
 if (showForm && selectedCategoryData) {
  return (
    <TambahForm
      category={selectedCategoryData}
      onBack={() => setShowForm(false)}
    />
  );
}

  if (loading) {
    return <div className="p-8">Memuat kategori...</div>;
  }

  if (error) {
    return <div className="p-8 text-red-500">{error}</div>;
  }

  return (
    <div className="min-h-[600px] bg-[#F2F3FF] px-5 py-5 sm:px-8 lg:px-12">
      <main className="mx-auto max-w-[1440px] space-y-5">
        <SecKategori
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        {selectedCategoryData && (
          <SecTable
            selectedCategory={selectedCategory}
            categoryTitle={
              categories.find((category) => category.id === selectedCategory)
                ?.title ?? ""
            }
            onTambah={() => setShowForm(true)}
          />
        )}
      </main>
    </div>
  );
}
