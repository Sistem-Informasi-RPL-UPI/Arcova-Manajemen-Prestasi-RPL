
"use client";

import {
    FolderPlus,
    Info,
} from "lucide-react";

import useAdminCategories from "@/hooks/useAdminCategories";

import AddGroupForm from "@/component/admin/category/AddGroupForm";
import GroupCard from "@/component/admin/category/GroupCard";
import DeleteConfirmModal from "@/component/admin/category/DeleteConfirmModal";

export default function Page() {
    const {
        groups,
        isLoadingGroups,

        isAddingGroup,
        newGroupName,
        setNewGroupName,
        newGroupCode,

        editingGroupId,
        editingGroupName,
        setEditingGroupName,

        addingCategoryGroupId,
        newCategoryName,
        setNewCategoryName,

        editingCategory,
        editingCategoryName,
        setEditingCategoryName,

        deleteTarget,
        setDeleteTarget,
        isDeleting,

        getNextCategoryId,

        openAddGroup,
        cancelAddGroup,
        saveNewGroup,

        openEditGroup,
        cancelEditGroup,
        saveGroup,
        deleteGroup,

        openAddCategory,
        cancelAddCategory,
        saveNewCategory,

        openEditCategory,
        cancelEditCategory,
        saveCategory,

        deleteCategory,
        confirmDelete,
    } = useAdminCategories();

    return (
        <div className="min-h-screen bg-[#F3F5FA] text-[#111827]">
            <main className="mx-auto w-full max-w-[1600px] space-y-6 px-5 py-8 md:px-6">

                {/* PAGE TITLE */}
                <section className="flex flex-col justify-between gap-5 rounded-2xl border border-[#DFE6F1] bg-white p-6 md:flex-row md:items-center md:px-7 md:py-7">
                    <h1 className="text-2xl font-extrabold tracking-tight text-[#111A30] md:text-[29px]">
                        Manajemen Group & Kategori Prestasi
                    </h1>

                    <button
                        type="button"
                        onClick={openAddGroup}
                        disabled={
                            isAddingGroup ||
                            !!editingGroupId ||
                            !!addingCategoryGroupId ||
                            !!editingCategory
                        }
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#1010C8] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#08089E] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <FolderPlus size={16} />
                        Tambah Group Baru
                    </button>
                </section>

                {/* GROUP LIST */}
                <section className="space-y-6">

                    {/* ADD GROUP FORM */}
                    {isAddingGroup && (
                        <AddGroupForm
                            newGroupCode={newGroupCode}
                            newGroupName={newGroupName}
                            setNewGroupName={setNewGroupName}
                            saveNewGroup={saveNewGroup}
                            cancelAddGroup={cancelAddGroup}
                        />
                    )}

                    {/* LOADING */}
                    {isLoadingGroups ? (
                        <div className="rounded-xl border border-[#DCE4EF] bg-white p-8 text-center text-sm text-[#718096]">
                            Memuat data group...
                        </div>
                    ) : (
                        groups.map((group) => (
                            <GroupCard
                                key={group.id}
                                group={group}

                                editingGroupId={editingGroupId}
                                editingGroupName={editingGroupName}
                                setEditingGroupName={setEditingGroupName}
                                onEditGroup={() => openEditGroup(group)}
                                onSaveGroup={() => saveGroup(group.id)}
                                onCancelEditGroup={cancelEditGroup}
                                onDeleteGroup={() => deleteGroup(group)}

                                addingCategoryGroupId={addingCategoryGroupId}
                                newCategoryName={newCategoryName}
                                setNewCategoryName={setNewCategoryName}
                                getNextCategoryId={getNextCategoryId}
                                onAddCategory={() => openAddCategory(group.id)}
                                onSaveNewCategory={() => saveNewCategory(group.id)}
                                onCancelAddCategory={cancelAddCategory}

                                editingCategory={editingCategory}
                                editingCategoryName={editingCategoryName}
                                setEditingCategoryName={setEditingCategoryName}
                                onEditCategory={(category) =>
                                    openEditCategory(group.id, category)
                                }
                                onSaveCategory={(categoryId) =>
                                    saveCategory(group.id, categoryId)
                                }
                                onCancelEditCategory={cancelEditCategory}
                                onDeleteCategory={(category) =>
                                    deleteCategory(group.id, category)
                                }

                                isAddingGroup={isAddingGroup}
                            />
                        ))
                    )}

                    {/* EMPTY GROUP */}
                    {!isLoadingGroups &&
                        groups.length === 0 &&
                        !isAddingGroup && (
                            <div className="rounded-2xl border border-dashed border-[#CBD8EA] bg-white px-6 py-16 text-center">
                                <FolderPlus
                                    className="mx-auto mb-3 text-[#A1B0C5]"
                                    size={36}
                                />

                                <p className="font-semibold text-[#64748B]">
                                    Belum ada group prestasi
                                </p>

                                <p className="mt-1 text-sm text-[#94A3B8]">
                                    Klik tombol Tambah Group Baru untuk memulai.
                                </p>
                            </div>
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
            <DeleteConfirmModal
                deleteTarget={deleteTarget}
                isDeleting={isDeleting}
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
            />
        </div>
    );
}
