"use client";

import { Check, Eraser, Eye, EyeOff, Loader2, SlidersHorizontal, Trash2, X } from "lucide-react";
import type { Category } from "./types";
import { getCategoryIcon } from "@/lib/category-icons";
import { createElement } from "react";

interface CategoryCardProps {
  category: Category;
  isEditing: boolean;
  editingName: string;
  /** true jika ada aksi lain yang sedang berjalan (tombol Edit Form dinonaktifkan). */
  locked: boolean;
  isSaving?: boolean;
  isToggling?: boolean;
  onEditingNameChange: (value: string) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onEditForm: () => void;
  onToggleDisplay?: () => void;
  onClearAchievements?: () => void;
  onDelete: () => void;
}

/** Kartu satu kategori: kode, nama (bisa diedit di tempat), toggle tampil di user, tombol Edit Form dan Hapus. */
export default function CategoryCard({
  category,
  isEditing,
  editingName,
  locked,
  isSaving = false,
  isToggling = false,
  onEditingNameChange,
  onSaveEdit,
  onCancelEdit,
  onEditForm,
  onToggleDisplay,
  onClearAchievements,
  onDelete,
}: CategoryCardProps) {
  const isDisplayed = category.isDisplayed ?? true;
  const achievementCount = category.achievementCount ?? 0;
  const iconElement = createElement(getCategoryIcon(category.icon ?? null), {
  className: `size-5 shrink-0 ${
    isDisplayed ? "text-[#2032B5]" : "text-slate-400"
  }`,
  "aria-hidden": true,
});
  return (
    <div
      className={`flex flex-col justify-between gap-4 rounded-xl border px-4 py-4 transition sm:flex-row sm:items-center ${
        isDisplayed
          ? "border-[#DFE7F2] bg-white hover:border-[#C5D8FA]"
          : "border-slate-200 bg-slate-100/80 opacity-60 hover:border-slate-300"
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {iconElement}
        {isEditing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSaveEdit();
            }}
            className="flex min-w-0 flex-1 items-center gap-2"
          >
            <input
              autoFocus
              type="text"
              value={editingName}
              disabled={isSaving}
              onChange={(e) => onEditingNameChange(e.target.value)}
              className="h-9 min-w-0 flex-1 border-b-2 border-[#2032B5] bg-transparent px-1 text-sm font-medium text-[#172036] outline-none disabled:opacity-60 md:text-base"
              placeholder="Masukkan nama kategori..."
              required
            />
            <button
              type="submit"
              disabled={isSaving}
              title="Simpan"
              className="rounded-lg p-2 text-green-600 transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
            </button>
            <button
              type="button"
              onClick={onCancelEdit}
              disabled={isSaving}
              title="Batal"
              className="rounded-lg p-2 text-[#94A3B8] transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={18} />
            </button>
          </form>
        ) : (
          <h3
            className={`text-sm font-medium leading-relaxed md:text-base ${
              isDisplayed ? "text-[#172036]" : "text-slate-500"
            }`}
          >
            {category.name}
          </h3>
        )}
      </div>

      {!isEditing && (
        <div className="flex shrink-0 flex-wrap items-center gap-4">
          {onToggleDisplay && (
            <button
              type="button"
              role="switch"
              aria-checked={isDisplayed}
              aria-label={
                isDisplayed
                  ? "Tampil di menu user (klik untuk sembunyikan)"
                  : "Disembunyikan dari menu user (klik untuk tampilkan)"
              }
              onClick={onToggleDisplay}
              disabled={locked || isToggling}
              title={
                isDisplayed
                  ? "Tampil di menu user (klik untuk sembunyikan)"
                  : "Disembunyikan dari menu user (klik untuk tampilkan)"
              }
              className={`inline-flex cursor-pointer items-center justify-center rounded-lg p-1.5 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 ${
                isDisplayed ? "text-[#2032B5]" : "text-slate-400"
              }`}
            >
              {isToggling ? (
                <Loader2 size={18} className="animate-spin text-[#2032B5]" />
              ) : isDisplayed ? (
                <Eye size={18} />
              ) : (
                <EyeOff size={18} />
              )}
            </button>
          )}
          {onClearAchievements && (
            <button
              type="button"
              onClick={onClearAchievements}
              disabled={locked || achievementCount === 0}
              title={
                achievementCount > 0
                  ? `Bersihkan ${achievementCount} data prestasi pada kategori ini`
                  : "Tidak ada data prestasi pada kategori ini"
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
            >
              <Eraser size={14} />
              Clear ({achievementCount})
            </button>
          )}
          <button
            type="button"
            onClick={onEditForm}
            disabled={locked}
            className="text-[#1111C8] transition hover:text-red-500"
          >
            <SlidersHorizontal size={16} />
          </button>
          <button
            type="button"
            onClick={onDelete}
            title="Hapus Kategori"
            className={`${ isDisplayed ? "text-slate-400" : "text-red-500" } transition hover:text-red-500`}
          >
            <Trash2 size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
