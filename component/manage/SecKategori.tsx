
"use client";

import KategoriCard from "./KategoriCard";
import { categories } from "@/Data/manage/data";

interface SecKategoriProps {
  selectedCategory: number;
  onSelectCategory: (id: number) => void;
}

export default function SecKategori({
  selectedCategory,
  onSelectCategory,
}: SecKategoriProps) {
  return (
    <section className="w-full space-y-3 py-1">
      <h2 className="text-base font-bold text-slate-900">
        Kategori Pengalaman Belajar & Rekognisi
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {categories.map((category) => (
          <KategoriCard
            key={category.id}
            id={category.id}
            title={category.title}
            count={category.count}
            icon={category.icon}
            isActive={selectedCategory === category.id}
            onClick={() => onSelectCategory(category.id)}
          />
        ))}
      </div>
    </section>
  );
}
