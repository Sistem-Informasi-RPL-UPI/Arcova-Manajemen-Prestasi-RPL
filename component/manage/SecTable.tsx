
"use client";

import Table, { type Achievement } from "./Table";
import TambahButton from "./TambahButton";

interface SecTableProps {
  selectedCategory: string;
  categoryTitle: string;
  refreshKey?: number;
  onTambah: () => void;
  onDeleted: () => void | Promise<void>;
  onEdit: (item: Achievement) => void;
}

export default function SecTable({
  selectedCategory,
  categoryTitle,
  refreshKey = 0,
  onTambah,
  onDeleted,
  onEdit,
}: SecTableProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold text-[#2032B5]">
            ✥
          </span>

          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            {categoryTitle}
          </h2>
        </div>

        <TambahButton onClick={onTambah} />
      </div>

      <div className="mt-5">
        <Table
          selectedCategory={selectedCategory}
          refreshKey={refreshKey}
          onDeleted={onDeleted}
          onEdit={onEdit}
        />
      </div>
    </section>
  );
}
