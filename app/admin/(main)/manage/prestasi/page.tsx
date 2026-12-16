"use client";

import { Check, FolderPlus, Info, X, XCircle } from "lucide-react";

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
        clearCategoryAchievements,
        deleteTarget,
        setDeleteTarget,
        isDeleting,
        isSaving,
        notification,
        setNotification,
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
                                    label=""
                                    value={newGroupName}
                                    placeholder="Masukkan nama group..."
                                    isSaving={isSaving}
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
                                        isSaving={isSaving}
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
                                                    icon: category.icon,
                                                    isDisplayed:
                                                        category.isDisplayed,
                                                    achievementCount:
                                                        category.achievementCount,
                                                }}
                                                isEditing={
                                                    editingCategory?.groupId ===
                                                        group.id &&
                                                    editingCategory?.categoryId ===
                                                        category.id
                                                }
                                                editingName={editingCategoryName}
                                                locked={locked}
                                                isSaving={isSaving}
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
                                                onClearAchievements={() =>
                                                    clearCategoryAchievements(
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
                                                label=""
                                                value={newCategoryName}
                                                placeholder="Masukkan nama kategori..."
                                                isSaving={isSaving}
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
                    isDeleting={isDeleting}
                    onCancel={() => setDeleteTarget(null)}
                    onConfirm={confirmDelete}
                />
            )}

            {/* POPUP NOTIFIKASI */}
            {notification && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4 backdrop-blur-[2px]"
                    role="dialog"
                    aria-modal="true"
                >
                    <div className="relative w-full max-w-sm rounded-2xl bg-white p-7 text-center shadow-2xl">
                        <button
                            type="button"
                            onClick={() => setNotification(null)}
                            aria-label="Tutup notifikasi"
                            className="absolute right-4 top-4 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                            <X size={18} />
                        </button>

                        <div
                            className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full ${
                                notification.type === "success"
                                    ? "bg-green-100 text-green-600"
                                    : "bg-red-100 text-red-600"
                            }`}
                        >
                            {notification.type === "success" ? (
                                <Check size={30} strokeWidth={2.5} />
                            ) : (
                                <XCircle size={30} strokeWidth={2.5} />
                            )}
                        </div>

                        <h2 className="text-xl font-bold text-[#363B58]">
                            {notification.title}
                        </h2>

                        <p className="mt-2 text-sm leading-relaxed text-slate-500">
                            {notification.message}
                        </p>

                        <button
                            type="button"
                            onClick={() => setNotification(null)}
                            className="mt-6 w-full rounded-xl bg-[#2032B5] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#182696]"
                        >
                            Oke
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
