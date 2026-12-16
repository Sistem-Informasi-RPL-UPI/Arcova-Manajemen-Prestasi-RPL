"use client";

import { Check, Pencil, SlidersHorizontal, Trash2, X } from "lucide-react";
import type { Category } from "./types";

interface CategoryItemProps {
    groupId: string;
    category: Category;
    isEditing: boolean;
    editingCategoryName: string;
    setEditingCategoryName: (value: string) => void;
    onEdit: () => void;
    onSave: () => void;
    onCancel: () => void;
    onDelete: () => void;
    isDisabled: boolean;
}

export default function CategoryItem({
    category,
    isEditing,
    editingCategoryName,
    setEditingCategoryName,
    onEdit,
    onSave,
    onCancel,
    onDelete,
    isDisabled,
}: CategoryItemProps) {
    return (
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#DFE7F2] bg-white px-4 py-4 transition hover:border-[#C5D8FA] sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-2">
                <span className="shrink-0 text-xs font-bold tracking-wider text-[#9AABC4]">
                    {category.displayId}
                </span>

                {isEditing ? (
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            onSave();
                        }}
                        className="flex min-w-0 flex-1 items-center gap-2"
                    >
                        <input
                            autoFocus
                            type="text"
                            value={editingCategoryName}
                            onChange={(e) => setEditingCategoryName(e.target.value)}
                            className="h-9 min-w-0 flex-1 border-b-2 border-[#2032B5] bg-transparent px-1 text-sm font-bold text-[#172036] outline-none md:text-base"
                            placeholder="Masukkan nama kategori..."
                            required
                        />

                        <button
                            type="submit"
                            title="Simpan"
                            className="rounded-lg p-2 text-green-600 transition hover:bg-green-50"
                        >
                            <Check size={18} />
                        </button>

                        <button
                            type="button"
                            onClick={onCancel}
                            title="Batal"
                            className="rounded-lg p-2 text-[#94A3B8] transition hover:bg-red-50 hover:text-red-500"
                        >
                            <X size={18} />
                        </button>
                    </form>
                ) : (
                    <h3 className="text-sm font-bold leading-relaxed text-[#172036] md:text-base">
                        {category.name}
                    </h3>
                )}
            </div>

            {!isEditing && (
                <div className="flex shrink-0 items-center gap-4">
                    <button
                        type="button"
                        onClick={onEdit}
                        disabled={isDisabled}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#CBDCFF] bg-[#F1F5FF] px-3 text-xs font-bold text-[#1111C8] transition hover:bg-[#E3EBFF] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <SlidersHorizontal size={14} />
                        Edit Form
                    </button>

                    <button
                        type="button"
                        onClick={onDelete}
                        title="Hapus Kategori"
                        className="text-[#9AABC0] transition hover:text-red-500"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            )}
        </div>
    );
}
