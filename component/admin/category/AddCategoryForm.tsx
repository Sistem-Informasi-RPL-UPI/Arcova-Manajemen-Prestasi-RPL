"use client";

import { Check, X } from "lucide-react";

interface AddCategoryFormProps {
    categoryId: string;
    categoryName: string;
    setCategoryName: (value: string) => void;
    saveCategory: () => void;
    cancelAddCategory: () => void;
}

export default function AddCategoryForm({
    categoryId,
    categoryName,
    setCategoryName,
    saveCategory,
    cancelAddCategory,
}: AddCategoryFormProps) {
    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                saveCategory();
            }}
            className="flex flex-col justify-between gap-4 rounded-xl border border-dashed border-[#3B82F6] bg-white px-4 py-4 sm:flex-row sm:items-center"
        >
            <div className="flex min-w-0 flex-1 items-center gap-2">
                <span className="shrink-0 text-xs font-bold tracking-wider text-[#9AABC4]">
                    {categoryId}
                </span>

                <input
                    autoFocus
                    type="text"
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    placeholder="Masukkan nama kategori..."
                    className="h-9 min-w-0 flex-1 border-b-2 border-[#1010C8] bg-transparent px-1 text-sm font-bold text-[#172036] outline-none placeholder:font-normal placeholder:text-[#A0AEC0]"
                    required
                />
            </div>

            <div className="flex shrink-0 items-center gap-3">
                <button
                    type="submit"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1010C8] px-4 text-xs font-bold text-white transition hover:bg-[#08089E]"
                >
                    <Check size={16} />
                    Simpan
                </button>

                <button
                    type="button"
                    onClick={cancelAddCategory}
                    title="Batal"
                    className="rounded-lg p-2 text-[#94A3B8] transition hover:bg-red-50 hover:text-red-500"
                >
                    <X size={18} />
                </button>
            </div>
        </form>
    );
}
