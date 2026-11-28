
"use client";

import KategoriCard from "./KategoriCard";
import type { Category } from "@/types/manage";

interface SecKategoriProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (id: string) => void;
}

const categoryIcons: Record<string, string> = {
  "Harga Satuan Pengalaman Belajar dari Kompetensi": "✥",
  "Pengakuan Jabatan dalam Organisasi": "♙",
  "Sertifikat Kompetensi Kerja": "▤",
};

export default function SecKategori({
  categories,
  selectedCategory,
  onSelectCategory,
}: SecKategoriProps) {
  return (
    <section className="w-full space-y-3 py-1">
      <h2 className="text-base font-bold text-slate-900">
        Kategori Pengalaman Belajar & Rekognisi
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <KategoriCard
            key={category.id}
            category={category}
            icon={categoryIcons[category.title] ?? "✥"}
            isActive={selectedCategory === category.id}
            onClick={() => onSelectCategory(category.id)}
          />
        ))}
      </div>
    </section>
  );
}
