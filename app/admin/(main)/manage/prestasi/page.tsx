"use client";

import { FolderPlus, Info } from "lucide-react";

import GroupCard from "@/component/admin-kategori/GroupCard";
import CategoryCard from "@/component/admin-kategori/CategoryCard";
import InlineAddForm from "@/component/admin-kategori/InlineAddForm";
import ConfirmDeleteDialog from "@/component/admin-kategori/ConfirmDeleteDialog";
import { AdminGroupsSkeleton } from "@/component/Skeletons";

import type { Group } from "@/component/admin-kategori/types";
import useAdminCategories from "@/hooks/useAdminCategories";

export default function Page() {
    const {
        groups,
        isLoadingGroups,

        isAddingGroup,
        newGroupName,
        setNewGroupName,
        newGroupCode,
        openAddGroup,
        cancelAddGroup,
        saveNewGroup,

        editingGroupId,
        editingGroupName,
        setEditingGroupName,
        openEditGroup,
        cancelEditGroup,
        saveGroup,
        deleteGroup,

        addingCategoryGroupId,
        newCategoryName,
        setNewCategoryName,
        openAddCategory,
        cancelAddCategory,
        saveNewCategory,

        editingCategory,
        editingCategoryName,
        setEditingCategoryName,
        openEditCategory,
        cancelEditCategory,
        saveCategory,

        deleteCategory,
        deleteTarget,
        setDeleteTarget,
        confirmDelete,
        togglingCategoryId,
        toggleCategoryVisibility,
    } = useAdminCategories();

    // Mengunci aksi lain ketika ada form yang sedang dibuka
    const locked =
        isAddingGroup ||
        !!editingGroupId ||
        !!addingCategoryGroupId ||
        !!editingCategory;

    return (
        <div className="page-shell text-[#1E293B]">
            <main className="page-container space-y-6">

                {/* PAGE TITLE */}
                <section className="flex flex-col justify-between gap-5 rounded-2xl border border-[#DFE6F1] bg-white p-6 md:flex-row md:items-center md:px-7 md:py-7">
                    <h1 className="text-2xl font-extrabold tracking-tight text-[#1E293B] md:text-[29px]">
                        Manajemen Group & Kategori Prestasi
                    </h1>

                    <button
                        type="button"
                        onClick={openAddGroup}
                        disabled={locked || isLoadingGroups}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#2032B5] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#182696] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <FolderPlus size={16} />
                        Tambah Group Baru
                    </button>
                </section>

                {/* GROUP LIST */}
                <section className="space-y-6">

                    {/* LOADING */}
                    {isLoadingGroups && <AdminGroupsSkeleton />}

                    {!isLoadingGroups && (
                        <>
                            {/* FORM TAMBAH GROUP */}
                            {isAddingGroup && (
                                <InlineAddForm
                                    variant="group"
                                    label={`GROUP ${newGroupCode}`}
                                    value={newGroupName}
                                    placeholder="Masukkan nama group..."
                                    onChange={setNewGroupName}
                                    onSave={saveNewGroup}
                                    onCancel={cancelAddGroup}
                                />
                            )}

                            {/* DATA GROUP DARI DATABASE */}
                            {groups.map((group) => {
                                const isAddingHere =
                                    addingCategoryGroupId === group.id;

                                // Data untuk tampilan kartu.
                                // ID database tetap digunakan untuk request API.
                                const displayGroup: Group = {
                                    id: group.code,
                                    name: group.name,
                                    categories: group.categories.map(
                                        (category) => ({
                                            id: category.displayId,
                                            name: category.name,
                                        })
                                    ),
                                };

                                return (
                                    <GroupCard
                                        key={group.id}
                                        group={displayGroup}
                                        isEditing={editingGroupId === group.id}
                                        editingName={editingGroupName}
                                        locked={locked}
                                        onEditingNameChange={setEditingGroupName}
                                        onSaveEdit={() => saveGroup(group.id)}
                                        onCancelEdit={cancelEditGroup}
                                        onEdit={() => openEditGroup(group)}
                                        onDelete={() => deleteGroup(group)}
                                        onAddCategory={() =>
                                            openAddCategory(group.id)
                                        }
                                        hasBody={
                                            group.categories.length > 0 ||
                                            isAddingHere
                                        }
                                        showEmpty={
                                            group.categories.length === 0 &&
                                            !isAddingHere
                                        }
                                    >
                                        {/* KATEGORI */}
                                        {group.categories.map((category) => (
                                            <CategoryCard
                                                key={category.id}
                                                category={{
                                                    id: category.displayId,
                                                    name: category.name,
                                                    isDisplayed:
                                                        category.isDisplayed,
                                                }}
                                                isEditing={
                                                    editingCategory?.groupId ===
                                                        group.id &&
                                                    editingCategory?.categoryId ===
                                                        category.id
                                                }
                                                editingName={editingCategoryName}
                                                locked={locked}
                                                isToggling={
                                                    togglingCategoryId ===
                                                    category.id
                                                }
                                                onEditingNameChange={
                                                    setEditingCategoryName
                                                }
                                                onSaveEdit={() =>
                                                    saveCategory(
                                                        group.id,
                                                        category.id
                                                    )
                                                }
                                                onCancelEdit={cancelEditCategory}
                                                onEditForm={() =>
                                                    openEditCategory(
                                                        group.id,
                                                        category
                                                    )
                                                }
                                                onToggleDisplay={() =>
                                                    toggleCategoryVisibility(
                                                        group.id,
                                                        category
                                                    )
                                                }
                                                onDelete={() =>
                                                    deleteCategory(
                                                        group.id,
                                                        category
                                                    )
                                                }
                                            />
                                        ))}

                                        {/* FORM TAMBAH KATEGORI */}
                                        {isAddingHere && (
                                            <InlineAddForm
                                                variant="category"
                                                label={group.code + "." +
                                                    String(
                                                        group.categories.length + 1
                                                    ).padStart(2, "0")}
                                                value={newCategoryName}
                                                placeholder="Masukkan nama kategori..."
                                                onChange={setNewCategoryName}
                                                onSave={() =>
                                                    saveNewCategory(group.id)
                                                }
                                                onCancel={cancelAddCategory}
                                            />
                                        )}
                                    </GroupCard>
                                );
                            })}

                            {/* EMPTY STATE */}
                            {groups.length === 0 && !isAddingGroup && (
                                <div className="rounded-2xl border border-dashed border-[#CBD8EA] bg-white px-6 py-16 text-center">
                                    <FolderPlus
                                        className="mx-auto mb-3 text-[#A1B0C5]"
                                        size={36}
                                    />

                                    <p className="font-semibold text-[#64748B]">
                                        Belum ada group prestasi
                                    </p>

                                    <p className="mt-1 text-sm text-[#94A3B8]">
                                        Klik tombol Tambah Group Baru untuk
                                        memulai.
                                    </p>
                                </div>
                            )}
                        </>
                    )}
                </section>

                {/* INFORMATION TIP */}
                <section className="flex items-start gap-3 rounded-xl border border-[#CFE0FF] bg-[#F0F6FF] px-4 py-4">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#DCEAFF] text-[#1111C8]">
                        <Info size={16} />
                    </div>

                    <p className="pt-0.5 text-xs leading-relaxed text-[#475569]">
                        <span className="font-bold text-[#172036]">
                            Tips Pengelolaan Struktur:
                        </span>{" "}
                        Perubahan urutan kategori atau pemindahan kategori
                        antar-group akan langsung tersinkronisasi otomatis
                        dengan pilihan form pengajuan mahasiswa dan
                        rekapitulasi poin SKPI.
                    </p>
                </section>
            </main>

            {/* DELETE CONFIRMATION */}
            {deleteTarget && (
                <ConfirmDeleteDialog
                    target={deleteTarget}
                    onCancel={() => setDeleteTarget(null)}
                    onConfirm={confirmDelete}
                />
            )}
        </div>
    );
}
