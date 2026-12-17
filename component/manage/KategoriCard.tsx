
"use client";

import { createElement } from "react";
import type { Category } from "@/types/manage";
import { getCategoryIcon } from "@/lib/category-icons";

interface KategoriCardProps {
  category: Category;
  icon: string | null;
  isActive: boolean;
  onClick: () => void;
}

export default function KategoriCard({
  category,
  icon,
  isActive,
  onClick,
}: KategoriCardProps) {
  const categoryIcon = createElement(
    getCategoryIcon(icon),
    {
      className: "size-5",
      "aria-hidden": true,
    }
  );

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-[157px] h-full w-full flex-col items-start rounded-xl border p-4 text-left shadow-sm transition-shadow duration-200 hover:shadow-md ${
        isActive
          ? "border-[#2032B5] bg-[#2032B5] text-white"
          : "border-slate-200 bg-white text-slate-800"
      }`}
    >
      <div className="flex w-full items-center justify-between">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
            isActive
              ? "bg-[#FFD45A] text-[#2032B5]"
              : "bg-blue-50 text-blue-700"
          }`}
        >
          {categoryIcon}
        </div>

        <span
          className={`rounded-full px-2.5 py-1 text-[11px] ${
            isActive
              ? "bg-white/15 text-white"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {category._count.achievements} Data
        </span>
      </div>

      <h3 className="mt-4 text-sm font-bold leading-5">
        {category.title}
      </h3>
    </button>
  );
}
