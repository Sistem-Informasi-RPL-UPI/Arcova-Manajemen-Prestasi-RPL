
"use client";

import { useState } from "react";
import {
    Plus,
    FolderPlus,
    Pencil,
    Trash2,
    SlidersHorizontal,
    Info,
    X,
    Check,
} from "lucide-react";

// ==============================
// TYPES
// ==============================

interface Category {
    id: string;
    name: string;
}

interface Group {
    id: string;
    name: string;
    categories: Category[];
}

interface DeleteTarget {
    type: "group" | "category";
    groupId: string;
    categoryId?: string;
    name: string;
}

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

                    {/* ADD GROUP INLINE */}

                    {isAddingGroup && (
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                saveNewGroup();
                            }}
                            className="flex flex-col justify-between gap-4 rounded-xl border border-dashed border-[#3B82F6] bg-white px-5 py-5 sm:flex-row sm:items-center md:px-6"
                        >
                            <div className="flex min-w-0 flex-1 items-center gap-3">

                                <span className="shrink-0 rounded-lg bg-[#1010C8] px-3 py-1 text-xs font-extrabold tracking-wider text-white">
                                    GROUP {newGroupId}
                                </span>

                                <input
                                    autoFocus
                                    type="text"
                                    value={newGroupName}
                                    onChange={(e) =>
                                        setNewGroupName(e.target.value)
                                    }
                                    placeholder="Masukkan nama group..."
                                    className="h-9 min-w-0 flex-1 border-b-2 border-[#1010C8] bg-transparent px-1 text-sm font-semibold text-[#111A30] outline-none placeholder:font-normal placeholder:text-[#A0AEC0]"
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
                                    onClick={cancelAddGroup}
                                    className="rounded-lg p-2 text-[#94A3B8] transition hover:bg-red-50 hover:text-red-500"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        </form>
                    )}

                    {/* GROUP ITEMS */}

                    {groups.map((group) => (
                        <div
                            key={group.id}
                            className="overflow-hidden rounded-2xl border border-[#DCE4EF] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03)] transition hover:border-[#BCD4FF]"
                        >

                            {/* GROUP HEADER */}

                            <div className="flex flex-col justify-between gap-4 border-b border-[#E0E6F0] px-5 py-5 sm:flex-row sm:items-center md:px-6">

                                <div className="flex min-w-0 flex-1 items-center gap-3">

                                    <span className="shrink-0 rounded-lg bg-[#1010C8] px-3 py-1 text-xs font-extrabold tracking-wider text-white">
                                        GROUP {group.id}
                                    </span>

                                    {editingGroupId === group.id ? (
                                        <form
                                            onSubmit={(e) => {
                                                e.preventDefault();
                                                saveGroup(group.id);
                                            }}
                                            className="flex min-w-0 flex-1 items-center gap-2"
                                        >
                                            <input
                                                autoFocus
                                                type="text"
                                                value={editingGroupName}
                                                onChange={(e) =>
                                                    setEditingGroupName(e.target.value)
                                                }
                                                className="h-9 min-w-0 flex-1 border-b-2 border-[#1010C8] bg-transparent px-1 text-base font-extrabold text-[#111A30] outline-none md:text-lg"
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
                                                onClick={cancelEditGroup}
                                                title="Batal"
                                                className="rounded-lg p-2 text-[#94A3B8] transition hover:bg-red-50 hover:text-red-500"
                                            >
                                                <X size={19} />
                                            </button>
                                        </form>
                                    ) : (
                                        <h2 className="text-base font-extrabold leading-snug text-[#111A30] md:text-lg">
                                            {group.name}
                                        </h2>
                                    )}
                                </div>

                                {/* GROUP ACTIONS */}

                                {editingGroupId !== group.id && (
                                    <div className="flex shrink-0 items-center gap-5 pl-1 sm:pl-0">

                                        <button
                                            type="button"
                                            onClick={() => openEditGroup(group)}
                                            title="Edit Group"
                                            className="text-[#71839F] transition hover:text-[#1010C8]"
                                        >
                                            <Pencil size={17} />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => deleteGroup(group)}
                                            title="Hapus Group"
                                            className="text-[#9AAAC0] transition hover:text-red-500"
                                        >
                                            <Trash2 size={17} />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => openAddCategory(group.id)}
                                            disabled={
                                                isAddingGroup ||
                                                !!editingGroupId ||
                                                !!addingCategoryGroupId ||
                                                !!editingCategory
                                            }
                                            className="ml-1 inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-bold text-[#1010C8] transition hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                                        >
                                            <Plus size={16} strokeWidth={2.5} />
                                            Tambah Kategori
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* CATEGORY LIST */}

                            {(group.categories.length > 0 ||
                                addingCategoryGroupId === group.id) && (
                                <div className="space-y-4 bg-[#FCFDFF] p-4 md:p-5">

                                    {group.categories.map((category) => {
                                        const isEditing =
                                            editingCategory?.groupId === group.id &&
                                            editingCategory?.categoryId === category.id;

                                        return (
                                            <div
                                                key={category.id}
                                                className="flex flex-col justify-between gap-4 rounded-xl border border-[#DFE7F2] bg-white px-4 py-4 transition hover:border-[#C5D8FA] sm:flex-row sm:items-center"
                                            >

                                                {/* CATEGORY INFO */}

                                                <div className="flex min-w-0 flex-1 items-center gap-2">

                                                    <span className="shrink-0 text-xs font-bold tracking-wider text-[#9AABC4]">
                                                        {category.id}
                                                    </span>

                                                    {isEditing ? (
                                                        <form
                                                            onSubmit={(e) => {
                                                                e.preventDefault();
                                                                saveCategory(group.id, category.id);
                                                            }}
                                                            className="flex min-w-0 flex-1 items-center gap-2"
                                                        >
                                                            <input
                                                                autoFocus
                                                                type="text"
                                                                value={editingCategoryName}
                                                                onChange={(e) =>
                                                                    setEditingCategoryName(e.target.value)
                                                                }
                                                                className="h-9 min-w-0 flex-1 border-b-2 border-[#1010C8] bg-transparent px-1 text-sm font-bold text-[#172036] outline-none md:text-base"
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
                                                                onClick={cancelEditCategory}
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

                                                {/* CATEGORY ACTIONS */}

                                                {!isEditing && (
                                                    <div className="flex shrink-0 items-center gap-4">

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openEditCategory(group.id, category)
                                                            }
                                                            disabled={
                                                                isAddingGroup ||
                                                                !!editingGroupId ||
                                                                !!addingCategoryGroupId ||
                                                                !!editingCategory
                                                            }
                                                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#CBDCFF] bg-[#F1F5FF] px-3 text-xs font-bold text-[#1111C8] transition hover:bg-[#E3EBFF] disabled:cursor-not-allowed disabled:opacity-50"
                                                        >
                                                            <SlidersHorizontal size={14} />
                                                            Edit Form
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                deleteCategory(group.id, category)
                                                            }
                                                            title="Hapus Kategori"
                                                            className="text-[#9AABC0] transition hover:text-red-500"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}

                                    {/* ADD CATEGORY INLINE */}

                                    {addingCategoryGroupId === group.id && (
                                        <form
                                            onSubmit={(e) => {
                                                e.preventDefault();
                                                saveNewCategory(group.id);
                                            }}
                                            className="flex flex-col justify-between gap-4 rounded-xl border border-dashed border-[#3B82F6] bg-white px-4 py-4 sm:flex-row sm:items-center"
                                        >
                                            <div className="flex min-w-0 flex-1 items-center gap-2">

                                                <span className="shrink-0 text-xs font-bold tracking-wider text-[#9AABC4]">
                                                    {getNextCategoryId(group)}
                                                </span>

                                                <input
                                                    autoFocus
                                                    type="text"
                                                    value={newCategoryName}
                                                    onChange={(e) =>
                                                        setNewCategoryName(e.target.value)
                                                    }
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
                                    )}
                                </div>
                            )}

                            {/* EMPTY CATEGORY */}

                            {group.categories.length === 0 &&
                                addingCategoryGroupId !== group.id && (
                                    <div className="bg-[#FCFDFF] px-5 py-8 text-center text-sm text-[#94A3B8]">
                                        Belum ada kategori pada group ini.
                                    </div>
                                )}
                        </div>
                    ))}

                    {/* EMPTY GROUP */}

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

            {/* ============================== */}
            {/* DELETE CONFIRMATION POPUP */}
            {/* ============================== */}

            {deleteTarget && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-[#101A35]/40 p-4 backdrop-blur-[2px]"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) {
                            setDeleteTarget(null);
                        }
                    }}
                >
                    <div className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">

                        <div className="flex flex-col items-center text-center">

                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
                                <Trash2
                                    size={25}
                                    className="text-red-500"
                                />
                            </div>

                            <h3 className="text-lg font-extrabold text-[#111A30]">
                                {deleteTarget.type === "group"
                                    ? "Hapus Group?"
                                    : "Hapus Kategori?"}
                            </h3>

                            <p className="mt-2 text-sm leading-relaxed text-[#718096]">
                                Apakah kamu yakin ingin menghapus{" "}
                                <span className="font-bold text-[#334155]">
                                    {deleteTarget.name}
                                </span>
                                ?
                                {deleteTarget.type === "group" &&
                                    " Seluruh kategori di dalam group ini juga akan terhapus."}
                                {" "}Tindakan ini tidak dapat dibatalkan.
                            </p>
                        </div>

                        <div className="mt-7 flex gap-3">

                            <button
                                type="button"
                                onClick={() => setDeleteTarget(null)}
                                className="flex-1 rounded-xl border border-[#DCE4EF] px-4 py-2.5 text-sm font-semibold text-[#64748B] transition hover:bg-slate-50"
                            >
                                Batal
                            </button>

                            <button
                                type="button"
                                onClick={confirmDelete}
                                className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                            >
                                Ya, Hapus
                            </button>

                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
