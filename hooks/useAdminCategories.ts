"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type {
    Category,
    Group,
    DeleteTarget,
} from "@/component/admin/category/types";

export default function useAdminCategories() {
    const router = useRouter();

    const [groups, setGroups] = useState<Group[]>([]);
    const [isLoadingGroups, setIsLoadingGroups] = useState(true);

    // ADD GROUP
    const [isAddingGroup, setIsAddingGroup] = useState(false);
    const [newGroupName, setNewGroupName] = useState("");
    const [newGroupCode, setNewGroupCode] = useState("");

    // EDIT GROUP
    const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
    const [editingGroupName, setEditingGroupName] = useState("");

    // ADD CATEGORY
    const [addingCategoryGroupId, setAddingCategoryGroupId] =
        useState<string | null>(null);
    const [newCategoryName, setNewCategoryName] = useState("");

    // EDIT CATEGORY NAME
    const [editingCategory, setEditingCategory] = useState<{
        groupId: string;
        categoryId: string;
    } | null>(null);
    const [editingCategoryName, setEditingCategoryName] = useState("");

    // DELETE
    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // SAVING & NOTIFICATION
    const [isSaving, setIsSaving] = useState(false);
    const [notification, setNotification] = useState<{
        type: "success" | "error";
        title: string;
        message: string;
    } | null>(null);

    // TOGGLE DISPLAY
    const [togglingCategoryId, setTogglingCategoryId] = useState<string | null>(
        null
    );

    // HELPER: PARSE RESPONSE
    const parseResponse = async (response: Response) => {
        const text = await response.text();

        try {
            return text ? JSON.parse(text) : null;
        } catch {
            console.error("INVALID API RESPONSE:", text);
            throw new Error(
                `Respons API tidak valid (HTTP ${response.status})`
            );
        }
    };

    // GENERATE GROUP CODE
    const getNextGroupCode = () => {
        const usedCodes = groups.map((group) =>
            group.code.charCodeAt(0)
        );

        return String.fromCharCode(
            Math.max(64, ...usedCodes) + 1
        );
    };

    // GENERATE CATEGORY ID
    const getNextCategoryId = (group: Group) => {
        const nextNumber = group.categories.length + 1;

        return `${group.code}.${String(nextNumber).padStart(2, "0")}`;
    };

    // GET GROUP
    const fetchGroups = async () => {
        try {
            setIsLoadingGroups(true);

            const response = await fetch("/api/admin/groups", {
                cache: "no-store",
            });

            const result = await parseResponse(response);

            if (!response.ok || !result?.success) {
                throw new Error(
                    result?.message || "Gagal mengambil data group"
                );
            }

            const mappedGroups: Group[] = result.data.map(
                (group: any, index: number) => {
                    const code = String.fromCharCode(65 + index);

                    return {
                        id: group.id,
                        code,
                        name: group.title,
                        order: group.order,
                        categories: (group.categories ?? []).map(
                            (category: any, categoryIndex: number) => ({
                                id: category.id,
                                name: category.title,
                                icon: category.icon,
                                displayId: `${code}.${String(
                                    categoryIndex + 1
                                ).padStart(2, "0")}`,
                                isDisplayed: category.isDisplayed ?? true,
                                achievementCount:
                                    typeof category.achievementCount === "number"
                                        ? category.achievementCount
                                        : 0,
                            })
                        ),
                    };
                }
            );

            setGroups(mappedGroups);
        } catch (error) {
            console.error("FETCH GROUP ERROR:", error);

            setNotification({
                type: "error",
                title: "Gagal Memuat Data",
                message:
                    error instanceof Error
                        ? error.message
                        : "Gagal mengambil data group",
            });
        } finally {
            setIsLoadingGroups(false);
        }
    };

    useEffect(() => {
        fetchGroups();
    }, []);

    // ADD GROUP
    const openAddGroup = () => {
        if (
            isAddingGroup ||
            editingGroupId ||
            addingCategoryGroupId ||
            editingCategory
        ) {
            return;
        }

        setNewGroupCode(getNextGroupCode());
        setNewGroupName("");
        setIsAddingGroup(true);
    };

    const cancelAddGroup = () => {
        setIsAddingGroup(false);
        setNewGroupName("");
        setNewGroupCode("");
    };

    const saveNewGroup = async () => {
        if (!newGroupName.trim() || isSaving) return;

        setIsSaving(true);
        try {
            const response = await fetch("/api/admin/groups", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    title: newGroupName.trim(),
                    order: groups.length,
                }),
            });

            const result = await parseResponse(response);

            if (!response.ok || !result?.success) {
                throw new Error(
                    result?.message || "Gagal menambahkan group"
                );
            }

            await fetchGroups();
            cancelAddGroup();

            setNotification({
                type: "success",
                title: "Berhasil",
                message: "Group berhasil ditambahkan!",
            });
        } catch (error) {
            console.error("POST GROUP ERROR:", error);

            setNotification({
                type: "error",
                title: "Gagal Menambahkan Group",
                message:
                    error instanceof Error
                        ? error.message
                        : "Gagal menambahkan group",
            });
        } finally {
            setIsSaving(false);
        }
    };

    // EDIT GROUP
    const openEditGroup = (group: Group) => {
        if (
            isAddingGroup ||
            addingCategoryGroupId ||
            editingCategory
        ) {
            return;
        }

        setEditingGroupId(group.id);
        setEditingGroupName(group.name);
    };

    const cancelEditGroup = () => {
        setEditingGroupId(null);
        setEditingGroupName("");
    };

    const saveGroup = async (groupId: string) => {
        if (!editingGroupName.trim() || isSaving) return;

        setIsSaving(true);
        try {
            const response = await fetch(
                `/api/admin/groups/${groupId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        title: editingGroupName.trim(),
                    }),
                }
            );

            const result = await parseResponse(response);

            if (!response.ok || !result?.success) {
                throw new Error(
                    result?.message || "Gagal mengubah nama group"
                );
            }

            setGroups((prev) =>
                prev.map((group) =>
                    group.id === groupId
                        ? {
                              ...group,
                              name: result.data.title,
                          }
                        : group
                )
            );

            cancelEditGroup();

            setNotification({
                type: "success",
                title: "Berhasil",
                message: "Nama group berhasil diperbarui!",
            });
        } catch (error) {
            console.error("PUT GROUP ERROR:", error);

            setNotification({
                type: "error",
                title: "Gagal Mengubah Group",
                message:
                    error instanceof Error
                        ? error.message
                        : "Gagal mengubah nama group",
            });
        } finally {
            setIsSaving(false);
        }
    };

    // DELETE GROUP
    const deleteGroup = (group: Group) => {
        setDeleteTarget({
            type: "group",
            groupId: group.id,
            name: `Group ${group.code}`,
        });
    };

    // ADD CATEGORY
    const openAddCategory = (groupId: string) => {
        if (
            isAddingGroup ||
            editingGroupId ||
            addingCategoryGroupId ||
            editingCategory
        ) {
            return;
        }

        setAddingCategoryGroupId(groupId);
        setNewCategoryName("");
    };

    const cancelAddCategory = () => {
        setAddingCategoryGroupId(null);
        setNewCategoryName("");
    };

    const saveNewCategory = async (groupId: string) => {
        const title = newCategoryName.trim();

        if (!title || isSaving) return;

        setIsSaving(true);
        try {
            const response = await fetch(
                `/api/admin/groups/${groupId}/categories`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        title,
                        format: {},
                        calculationMethod: "Matrix",
                        calculation: null,
                        isDisplayed: false,
                    }),
                }
            );

            const result = await parseResponse(response);

            if (!response.ok || !result?.success) {
                throw new Error(
                    result?.message || "Gagal menyimpan kategori"
                );
            }

            await fetchGroups();
            cancelAddCategory();
        } catch (error) {
            console.error("POST CATEGORY ERROR:", error);

            setNotification({
                type: "error",
                title: "Gagal Menambahkan Kategori",
                message:
                    error instanceof Error
                        ? error.message
                        : "Gagal menambahkan kategori",
            });
        } finally {
            setIsSaving(false);
        }
    };

    // EDIT FORM CATEGORY
    const openEditCategory = (
        groupId: string,
        category: Category
    ) => {
        router.push(
            `/admin/form-builder?groupId=${encodeURIComponent(groupId)}&categoryId=${encodeURIComponent(category.id)}`
        );
    };

    // CANCEL EDIT CATEGORY NAME
    const cancelEditCategory = () => {
        setEditingCategory(null);
        setEditingCategoryName("");
    };

    // SAVE CATEGORY NAME
    const saveCategory = async (
        groupId: string,
        categoryId: string
    ) => {
        const title = editingCategoryName.trim();

        if (!title || isSaving) return;

        setIsSaving(true);
        try {
            const response = await fetch(
                `/api/admin/groups/${groupId}/categories/${categoryId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        title,
                    }),
                }
            );

            const result = await parseResponse(response);

            if (!response.ok || !result?.success) {
                throw new Error(
                    result?.message || "Gagal mengubah kategori"
                );
            }

            await fetchGroups();
            cancelEditCategory();

            setNotification({
                type: "success",
                title: "Berhasil",
                message: "Kategori berhasil diperbarui!",
            });
        } catch (error) {
            console.error("PUT CATEGORY ERROR:", error);

            setNotification({
                type: "error",
                title: "Gagal Mengubah Kategori",
                message:
                    error instanceof Error
                        ? error.message
                        : "Gagal mengubah kategori",
            });
        } finally {
            setIsSaving(false);
        }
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

    // CLEAR ACHIEVEMENTS IN CATEGORY
    const clearCategoryAchievements = (
        groupId: string,
        category: Category
    ) => {
        setDeleteTarget({
            type: "clear_achievements",
            groupId,
            categoryId: category.id,
            name: category.name,
            count: category.achievementCount ?? 0,
        });
    };

    // CONFIRM DELETE
    const confirmDelete = async () => {
        if (!deleteTarget || isDeleting) return;

        setIsDeleting(true);

        try {
            const target = deleteTarget;

            const url =
                target.type === "group"
                    ? `/api/admin/groups/${target.groupId}`
                    : target.type === "clear_achievements"
                      ? `/api/admin/groups/${target.groupId}/categories/${target.categoryId}/achievements`
                      : `/api/admin/groups/${target.groupId}/categories/${target.categoryId}`;

            const response = await fetch(url, {
                method: "DELETE",
            });

            const result = await parseResponse(response);

            if (!response.ok || !result?.success) {
                throw new Error(
                    result?.message || "Gagal menghapus data"
                );
            }

            await fetchGroups();
            setDeleteTarget(null);

            setNotification({
                type: "success",
                title: "Berhasil",
                message:
                    target.type === "group"
                        ? "Group berhasil dihapus dan urutannya dirapikan!"
                        : target.type === "clear_achievements"
                          ? result?.message || "Data prestasi pada kategori berhasil dibersihkan!"
                          : "Kategori berhasil dihapus dan nomornya dirapikan!",
            });
        } catch (error) {
            console.error("DELETE ERROR:", error);

            setNotification({
                type: "error",
                title: "Gagal Menghapus Data",
                message:
                    error instanceof Error
                        ? error.message
                        : "Gagal menghapus data",
            });
        } finally {
            setIsDeleting(false);
        }
    };

    const toggleCategoryVisibility = async (
        groupId: string,
        category: Category
    ) => {
        if (togglingCategoryId) return;
        const nextValue = !category.isDisplayed;

        setTogglingCategoryId(category.id);
        setGroups((prev) =>
            prev.map((group) =>
                group.id === groupId
                    ? {
                          ...group,
                          categories: group.categories.map((cat) =>
                              cat.id === category.id
                                  ? { ...cat, isDisplayed: nextValue }
                                  : cat
                          ),
                      }
                    : group
            )
        );

        try {
            const response = await fetch(
                `/api/admin/groups/${groupId}/categories/${category.id}`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ isDisplayed: nextValue }),
                }
            );
            const result = await parseResponse(response);
            if (!response.ok || !result?.success) {
                throw new Error(
                    result?.message || "Gagal mengubah visibilitas kategori"
                );
            }
        } catch (error) {
            setGroups((prev) =>
                prev.map((group) =>
                    group.id === groupId
                        ? {
                              ...group,
                              categories: group.categories.map((cat) =>
                                  cat.id === category.id
                                      ? { ...cat, isDisplayed: category.isDisplayed }
                                      : cat
                              ),
                          }
                        : group
                )
            );
            setNotification({
                type: "error",
                title: "Gagal Mengubah Visibilitas",
                message:
                    error instanceof Error
                        ? error.message
                        : "Gagal mengubah visibilitas kategori",
            });
        } finally {
            setTogglingCategoryId(null);
        }
    };

    return {
        groups,
        isLoadingGroups,

        isAddingGroup,
        setIsAddingGroup,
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
        isSaving,
        notification,
        setNotification,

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
        clearCategoryAchievements,
        confirmDelete,
        togglingCategoryId,
        toggleCategoryVisibility,
    };
}
