"use client";

import type { ReactNode } from "react";
import { Check, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import type { Group } from "./types";

interface GroupCardProps {
  group: Group;
  isEditing: boolean;
  editingName: string;
  /** true jika ada aksi lain yang sedang berjalan (tombol Tambah Kategori dinonaktifkan). */
  locked: boolean;
  isSaving?: boolean;
  onEditingNameChange: (value: string) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onAddCategory: () => void;
  /** Daftar kartu kategori dan form tambah kategori (lihat CategoryCard dan InlineAddForm). */
  children: ReactNode;
  /** Tampilkan teks "Belum ada kategori" jika grup kosong dan tidak sedang menambah. */
  showEmpty: boolean;
  hasBody: boolean;
}

/** Kartu satu group: kode, nama (bisa diedit di tempat), aksi, lalu isi kategorinya. */
export default function GroupCard({
  group,
  isEditing,
  editingName,
  locked,
  isSaving = false,
  onEditingNameChange,
  onSaveEdit,
  onCancelEdit,
  onEdit,
  onDelete,
  onAddCategory,
  children,
  showEmpty,
  hasBody,
}: GroupCardProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#DCE4EF] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03)] transition hover:border-[#BCD4FF]">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E0E6F0] px-5 py-5 sm:flex-row sm:items-center md:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="shrink-0 rounded-lg bg-[#2032B5] px-3 py-1 text-xs font-extrabold tracking-wider text-white">
            {group.id}
          </span>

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
                className="h-9 min-w-0 flex-1 border-b-2 border-[#2032B5] bg-transparent px-1 text-base font-extrabold text-[#1E293B] outline-none disabled:opacity-60 md:text-lg"
                placeholder="Masukkan nama group..."
                required
              />
              <button
                type="submit"
                disabled={isSaving}
                title="Simpan"
                className="rounded-lg p-2 text-green-600 transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving ? <Loader2 size={19} className="animate-spin" /> : <Check size={19} />}
              </button>
              <button
                type="button"
                onClick={onCancelEdit}
                disabled={isSaving}
                title="Batal"
                className="rounded-lg p-2 text-[#94A3B8] transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </form>
          ) : (
            <h2 className="text-base font-extrabold leading-snug text-[#1E293B] md:text-lg">{group.name}</h2>
          )}
        </div>

        {!isEditing && (
          <div className="flex shrink-0 items-center gap-5 pl-1 sm:pl-0">
            <button type="button" onClick={onEdit} title="Edit Group" className="text-[#71839F] transition hover:text-[#2032B5]">
              <Pencil size={17} />
            </button>
            <button type="button" onClick={onDelete} title="Hapus Group" className="text-[#9AAAC0] transition hover:text-red-500">
              <Trash2 size={17} />
            </button>
            <button
              type="button"
              onClick={onAddCategory}
              disabled={locked}
              className="ml-1 inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-bold text-[#2032B5] transition hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
            >
              <Plus size={16} strokeWidth={2.5} />
              Tambah Kategori
            </button>
          </div>
        )}
      </div>

      {hasBody && <div className="space-y-4 bg-[#FCFDFF] p-4 md:p-5">{children}</div>}

      {showEmpty && (
        <div className="bg-[#FCFDFF] px-5 py-8 text-center text-sm text-[#94A3B8]">
          Belum ada kategori pada group ini.
        </div>
      )}
    </div>
  );
}
