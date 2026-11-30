"use client";

import { useState } from "react";
import { FolderPlus, Info } from "lucide-react";

import GroupCard from "@/component/admin-kategori/GroupCard";
import CategoryCard from "@/component/admin-kategori/CategoryCard";
import InlineAddForm from "@/component/admin-kategori/InlineAddForm";
import ConfirmDeleteDialog from "@/component/admin-kategori/ConfirmDeleteDialog";
import type { Category, DeleteTarget, Group } from "@/component/admin-kategori/types";

// ==============================
// INITIAL DATA
// ==============================

const initialGroups: Group[] = [
    {
        id: "B",
        name: "Kompetisi, Kejuaraan & Programming Challenge",
        categories: [
            {
                id: "B.01",
                name: "GEMASTIK & Pagelaran Mahasiswa Nasional TIK",
            },
            {
                id: "B.03",
                name: "Kompetisi Internasional & Coding Challenge (IEEEXtreme, ICPC)",
            },
        ],
    },
    {
        id: "C",
        name: "Sertifikasi Profesi & Lisensi Industri Internasional",
        categories: [
            {
                id: "C.01",
                name: "Sertifikasi Cloud Computing & Software Architecture (Global Vendor)",
            },
            {
                id: "C.02",
                name: "Sertifikasi Kompetensi BNSP & Lembaga Sertifikasi Profesi (LSP)",
            },
        ],
    },
    {
        id: "D",
        name: "Keaktifan Organisasi Kemahasiswaan, HIMA & Kepanitiaan Kampus",
        categories: [
            {
                id: "D.01",
                name: "Jabatan Pengurus Ormawa (BEM, HIMA RPL, DPM, UKM)",
            },
        ],
    },
];

// ==============================
// MAIN COMPONENT
// ==============================

export default function Page() {
    const [groups, setGroups] = useState<Group[]>(initialGroups);

    // ADD GROUP
    const [isAddingGroup, setIsAddingGroup] = useState(false);
    const [newGroupName, setNewGroupName] = useState("");
    const [newGroupId, setNewGroupId] = useState("");

    // EDIT GROUP
    const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
    const [editingGroupName, setEditingGroupName] = useState("");

    // ADD CATEGORY
    const [addingCategoryGroupId, setAddingCategoryGroupId] = useState<string | null>(null);
    const [newCategoryName, setNewCategoryName] = useState("");

    // EDIT CATEGORY
    const [editingCategory, setEditingCategory] = useState<{
        groupId: string;
        categoryId: string;
    } | null>(null);
    const [editingCategoryName, setEditingCategoryName] = useState("");

    // DELETE POPUP
    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

    // ==============================
    // GROUP FUNCTIONS
    // ==============================

    const getNextGroupId = () => {
        const usedIds = groups.map((group) =>
            group.id.charCodeAt(0)
        );

        return String.fromCharCode(
            Math.max(64, ...usedIds) + 1
        );
    };

    // ADD GROUP

    const openAddGroup = () => {
        if (
            isAddingGroup ||
            editingGroupId ||
            addingCategoryGroupId ||
            editingCategory
        ) return;

        setNewGroupId(getNextGroupId());
        setNewGroupName("");
        setIsAddingGroup(true);
    };

    const cancelAddGroup = () => {
        setIsAddingGroup(false);
        setNewGroupName("");
        setNewGroupId("");
    };

    const saveNewGroup = () => {
        if (!newGroupName.trim()) return;

        const newGroup: Group = {
            id: newGroupId,
            name: newGroupName.trim(),
            categories: [],
        };

        setGroups((prev) => [newGroup, ...prev]);
        cancelAddGroup();
    };

    // EDIT GROUP

    const openEditGroup = (group: Group) => {
        if (
            isAddingGroup ||
            addingCategoryGroupId ||
            editingCategory
        ) return;

        setEditingGroupId(group.id);
        setEditingGroupName(group.name);
    };

    const cancelEditGroup = () => {
        setEditingGroupId(null);
        setEditingGroupName("");
    };

    const saveGroup = (groupId: string) => {
        if (!editingGroupName.trim()) return;

        setGroups((prev) =>
            prev.map((group) =>
                group.id === groupId
                    ? {
                          ...group,
                          name: editingGroupName.trim(),
                      }
                    : group
            )
        );

        cancelEditGroup();
    };

    // DELETE GROUP

    const deleteGroup = (group: Group) => {
        setDeleteTarget({
            type: "group",
            groupId: group.id,
            name: `Group ${group.id}`,
        });
    };

    // ==============================
    // CATEGORY FUNCTIONS
    // ==============================

    // GENERATE CATEGORY ID

    const getNextCategoryId = (group: Group) => {
        const numbers = group.categories.map((category) =>
            Number(category.id.split(".")[1])
        );

        const nextNumber = Math.max(0, ...numbers) + 1;

        return `${group.id}.${String(nextNumber).padStart(2, "0")}`;
    };

    // ADD CATEGORY INLINE

    const openAddCategory = (groupId: string) => {
        if (
            isAddingGroup ||
            editingGroupId ||
            addingCategoryGroupId ||
            editingCategory
        ) return;

        setAddingCategoryGroupId(groupId);
        setNewCategoryName("");
    };

    const cancelAddCategory = () => {
        setAddingCategoryGroupId(null);
        setNewCategoryName("");
    };

    const saveNewCategory = (groupId: string) => {
        if (!newCategoryName.trim()) return;

        setGroups((prev) =>
            prev.map((group) => {
                if (group.id !== groupId) return group;

                const newCategory: Category = {
                    id: getNextCategoryId(group),
                    name: newCategoryName.trim(),
                };

                return {
                    ...group,
                    categories: [
                        ...group.categories,
                        newCategory,
                    ],
                };
            })
        );

        cancelAddCategory();
    };

    // EDIT CATEGORY INLINE

    const openEditCategory = (
        groupId: string,
        category: Category
    ) => {
        if (
            isAddingGroup ||
            editingGroupId ||
            addingCategoryGroupId ||
            editingCategory
        ) return;

        setEditingCategory({
            groupId,
            categoryId: category.id,
        });

        setEditingCategoryName(category.name);
    };

    const cancelEditCategory = () => {
        setEditingCategory(null);
        setEditingCategoryName("");
    };

    const saveCategory = (
        groupId: string,
        categoryId: string
    ) => {
        if (!editingCategoryName.trim()) return;

        setGroups((prev) =>
            prev.map((group) =>
                group.id === groupId
                    ? {
                          ...group,
                          categories: group.categories.map(
                              (category) =>
                                  category.id === categoryId
                                      ? {
                                            ...category,
                                            name: editingCategoryName.trim(),
                                        }
                                      : category
                          ),
                      }
                    : group
            )
        );

        cancelEditCategory();
    };

    // DELETE CATEGORY

    const deleteCategory = (
        groupId: string,
        category: Category
    ) => {
        setDeleteTarget({
            type: "category",
            groupId,
            categoryId: category.id,
            name: category.name,
        });
    };

    // CONFIRM DELETE

    const confirmDelete = () => {
        if (!deleteTarget) return;

        if (deleteTarget.type === "group") {
            setGroups((prev) =>
                prev.filter(
                    (group) => group.id !== deleteTarget.groupId
                )
            );
        } else {
            setGroups((prev) =>
                prev.map((group) =>
                    group.id === deleteTarget.groupId
                        ? {
                              ...group,
                              categories: group.categories.filter(
                                  (category) =>
                                      category.id !== deleteTarget.categoryId
                              ),
                          }
                        : group
                )
            );
        }

        setDeleteTarget(null);
    };

    // Ada aksi yang sedang berjalan? Tombol lain dikunci supaya hanya satu isian aktif.
    const locked =
        isAddingGroup ||
        !!editingGroupId ||
        !!addingCategoryGroupId ||
        !!editingCategory;

    // ==============================
    // RENDER
    // ==============================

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
                        disabled={locked}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#1010C8] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#08089E] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <FolderPlus size={16} />
                        Tambah Group Baru
                    </button>
                </section>

                {/* GROUP LIST */}
                <section className="space-y-6">
                    {isAddingGroup && (
                        <InlineAddForm
                            variant="group"
                            label={`GROUP ${newGroupId}`}
                            value={newGroupName}
                            placeholder="Masukkan nama group..."
                            onChange={setNewGroupName}
                            onSave={saveNewGroup}
                            onCancel={cancelAddGroup}
                        />
                    )}

                    {groups.map((group) => {
                        const isAddingHere = addingCategoryGroupId === group.id;

                        return (
                            <GroupCard
                                key={group.id}
                                group={group}
                                isEditing={editingGroupId === group.id}
                                editingName={editingGroupName}
                                locked={locked}
                                onEditingNameChange={setEditingGroupName}
                                onSaveEdit={() => saveGroup(group.id)}
                                onCancelEdit={cancelEditGroup}
                                onEdit={() => openEditGroup(group)}
                                onDelete={() => deleteGroup(group)}
                                onAddCategory={() => openAddCategory(group.id)}
                                hasBody={group.categories.length > 0 || isAddingHere}
                                showEmpty={group.categories.length === 0 && !isAddingHere}
                            >
                                {group.categories.map((category) => (
                                    <CategoryCard
                                        key={category.id}
                                        category={category}
                                        isEditing={
                                            editingCategory?.groupId === group.id &&
                                            editingCategory?.categoryId === category.id
                                        }
                                        editingName={editingCategoryName}
                                        locked={locked}
                                        onEditingNameChange={setEditingCategoryName}
                                        onSaveEdit={() => saveCategory(group.id, category.id)}
                                        onCancelEdit={cancelEditCategory}
                                        onEditForm={() => openEditCategory(group.id, category)}
                                        onDelete={() => deleteCategory(group.id, category)}
                                    />
                                ))}

                                {isAddingHere && (
                                    <InlineAddForm
                                        variant="category"
                                        label={getNextCategoryId(group)}
                                        value={newCategoryName}
                                        placeholder="Masukkan nama kategori..."
                                        onChange={setNewCategoryName}
                                        onSave={() => saveNewCategory(group.id)}
                                        onCancel={cancelAddCategory}
                                    />
                                )}
                            </GroupCard>
                        );
                    })}

                    {/* EMPTY GROUP */}
                    {groups.length === 0 && !isAddingGroup && (
                        <div className="rounded-2xl border border-dashed border-[#CBD8EA] bg-white px-6 py-16 text-center">
                            <FolderPlus className="mx-auto mb-3 text-[#A1B0C5]" size={36} />
                            <p className="font-semibold text-[#64748B]">Belum ada group prestasi</p>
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
                        <span className="font-bold text-[#172036]">Tips Pengelolaan Struktur:</span>{" "}
                        Perubahan urutan kategori atau pemindahan kategori antar-group akan langsung
                        tersinkronisasi otomatis dengan pilihan form pengajuan mahasiswa dan rekapitulasi poin SKPI.
                    </p>
                </section>
            </main>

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
