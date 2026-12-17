
"use client";

import KategoriCard from "./KategoriCard";
import type { Category } from "@/types/manage";

interface SecKategoriProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (id: string) => void;
}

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

      <div
        role="region"
        aria-label="Daftar kategori"
        tabIndex={0}
        className="flex snap-x snap-proximity gap-4 overflow-x-auto px-1 pb-3 pt-1 [scrollbar-width:thin]"
      >
        {categories.map((category) => (
          <div
            key={category.id}
            className="flex w-[calc((100%-4rem)/5)] min-w-[220px] shrink-0 snap-start"
          >
            <KategoriCard
              category={category}
              icon={category.icon ?? null}
              isActive={selectedCategory === category.id}
              onClick={() => onSelectCategory(category.id)}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
