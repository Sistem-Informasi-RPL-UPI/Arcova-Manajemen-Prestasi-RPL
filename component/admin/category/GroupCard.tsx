"use client";

import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import type { Group, Category } from "./types";
import CategoryItem from "./CategoryItem";
import AddCategoryForm from "./AddCategoryForm";

interface GroupCardProps {
    group: Group;

    editingGroupId: string | null;
    editingGroupName: string;
    setEditingGroupName: (value: string) => void;
    onEditGroup: () => void;
    onSaveGroup: () => void;
    onCancelEditGroup: () => void;
    onDeleteGroup: () => void;

    addingCategoryGroupId: string | null;
    newCategoryName: string;
    setNewCategoryName: (value: string) => void;
    getNextCategoryId: (group: Group) => string;
    onAddCategory: () => void;
    onSaveNewCategory: () => void;
    onCancelAddCategory: () => void;

    editingCategory: {
        groupId: string;
        categoryId: string;
    } | null;
    editingCategoryName: string;
    setEditingCategoryName: (value: string) => void;
    onEditCategory: (category: Category) => void;
    onSaveCategory: (categoryId: string) => void;
    onCancelEditCategory: () => void;
    onDeleteCategory: (category: Category) => void;

    isAddingGroup: boolean;
}

export default function GroupCard({
    group,
    editingGroupId,
    editingGroupName,
    setEditingGroupName,
    onEditGroup,
    onSaveGroup,
    onCancelEditGroup,
    onDeleteGroup,
    addingCategoryGroupId,
    newCategoryName,
    setNewCategoryName,
    getNextCategoryId,
    onAddCategory,
    onSaveNewCategory,
    onCancelAddCategory,
    editingCategory,
    editingCategoryName,
    setEditingCategoryName,
    onEditCategory,
    onSaveCategory,
    onCancelEditCategory,
    onDeleteCategory,
    isAddingGroup,
}: GroupCardProps) {
    const isEditingGroup = editingGroupId === group.id;
    const isAddingCategory = addingCategoryGroupId === group.id;

    const isEditingAnyCategory = Boolean(editingCategory);

    const isDisabled =
        isAddingGroup ||
        Boolean(editingGroupId) ||
        Boolean(addingCategoryGroupId) ||
        isEditingAnyCategory;

    return (
        <div className="overflow-hidden rounded-2xl border border-[#DCE4EF] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03)] transition hover:border-[#BCD4FF]">
            {/* GROUP HEADER */}
            <div className="flex flex-col justify-between gap-4 border-b border-[#E0E6F0] px-5 py-5 sm:flex-row sm:items-center md:px-6">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="shrink-0 rounded-lg bg-[#2032B5] px-3 py-1 text-xs font-extrabold tracking-wider text-white">
                        GROUP {group.code}
                    </span>

                    {isEditingGroup ? (
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                onSaveGroup();
                            }}
                            className="flex min-w-0 flex-1 items-center gap-2"
                        >
                            <input
                                autoFocus
                                type="text"
                                value={editingGroupName}
                                onChange={(e) => setEditingGroupName(e.target.value)}
                                className="h-9 min-w-0 flex-1 border-b-2 border-[#2032B5] bg-transparent px-1 text-base font-extrabold text-[#1E293B] outline-none md:text-lg"
                                placeholder="Masukkan nama group..."
                                required
                            />

                            <button
                                type="submit"
                                title="Simpan"
                                className="rounded-lg p-2 text-green-600 transition hover:bg-green-50"
                            >
                                <Check size={19} />
                            </button>

                            <button
                                type="button"
                                onClick={onCancelEditGroup}
                                title="Batal"
                                className="rounded-lg p-2 text-[#94A3B8] transition hover:bg-red-50 hover:text-red-500"
                            >
                                <X size={19} />
                            </button>
                        </form>
                    ) : (
                        <h2 className="text-base font-extrabold leading-snug text-[#1E293B] md:text-lg">
                            {group.name}
                        </h2>
                    )}
                </div>

                {!isEditingGroup && (
                    <div className="flex shrink-0 items-center gap-5 pl-1 sm:pl-0">
                        <button
                            type="button"
                            onClick={onEditGroup}
                            title="Edit Group"
                            className="text-[#71839F] transition hover:text-[#2032B5]"
                        >
                            <Pencil size={17} />
                        </button>

                        <button
                            type="button"
                            onClick={onDeleteGroup}
                            title="Hapus Group"
                            className="text-[#9AAAC0] transition hover:text-red-500"
                        >
                            <Trash2 size={17} />
                        </button>

                        <button
                            type="button"
                            onClick={onAddCategory}
                            disabled={isDisabled}
                            className="ml-1 inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-bold text-[#2032B5] transition hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                        >
                            <Plus size={16} strokeWidth={2.5} />
                            Tambah Kategori
                        </button>
                    </div>
                )}
            </div>

            {/* CATEGORY LIST */}
            {(group.categories.length > 0 || isAddingCategory) && (
                <div className="space-y-4 bg-[#FCFDFF] p-4 md:p-5">
                    {group.categories.map((category) => {
                        const isEditing =
                            editingCategory?.groupId === group.id &&
                            editingCategory?.categoryId === category.id;

                        return (
                            <CategoryItem
                                key={category.id}
                                groupId={group.id}
                                category={category}
                                isEditing={isEditing}
                                editingCategoryName={editingCategoryName}
                                setEditingCategoryName={setEditingCategoryName}
                                onEdit={() => onEditCategory(category)}
                                onSave={() => onSaveCategory(category.id)}
                                onCancel={onCancelEditCategory}
                                onDelete={() => onDeleteCategory(category)}
                                isDisabled={isDisabled}
                            />
                        );
                    })}

                    {/* ADD CATEGORY FORM */}
                    {isAddingCategory && (
                        <AddCategoryForm
                            categoryId={getNextCategoryId(group)}
                            categoryName={newCategoryName}
                            setCategoryName={setNewCategoryName}
                            saveCategory={onSaveNewCategory}
                            cancelAddCategory={onCancelAddCategory}
                        />
                    )}
                </div>
            )}

            {/* EMPTY CATEGORY */}
            {group.categories.length === 0 && !isAddingCategory && (
                <div className="bg-[#FCFDFF] px-5 py-8 text-center text-sm text-[#94A3B8]">
                    Belum ada kategori pada group ini.
                </div>
            )}
        </div>
    );
}
