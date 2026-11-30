"use client";

import { useEffect, useState } from "react";
import type { Category, Group, DeleteTarget } from "@/component/admin/category/types";

export default function useAdminCategories() {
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
    const [addingCategoryGroupId, setAddingCategoryGroupId] = useState<string | null>(null);
    const [newCategoryName, setNewCategoryName] = useState("");

    // EDIT CATEGORY
    const [editingCategory, setEditingCategory] = useState<{
        groupId: string;
        categoryId: string;
    } | null>(null);
    const [editingCategoryName, setEditingCategoryName] = useState("");

    // DELETE
    const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // HELPER: PARSE RESPONSE
    const parseResponse = async (response: Response) => {
        const text = await response.text();

        try {
            return text ? JSON.parse(text) : null;
        } catch {
            console.error("INVALID API RESPONSE:", text);
            throw new Error(`Respons API tidak valid (HTTP ${response.status})`);
        }
    };

    // GENERATE GROUP CODE
    const getNextGroupCode = () => {
        const usedCodes = groups.map((group) => group.code.charCodeAt(0));
        return String.fromCharCode(Math.max(65, ...usedCodes) + 1);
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

            const response = await fetch("/api/admin/groups");
            const result = await parseResponse(response);

            if (!response.ok || !result?.success) {
                throw new Error(result?.message || "Gagal mengambil data group");
            }

            const mappedGroups: Group[] = result.data.map(
                (group: any, index: number) => {
                    const code = String.fromCharCode(66 + index);

                    return {
                        id: group.id,
                        code,
                        name: group.title,
                        order: group.order,
                        categories: (group.categories ?? []).map(
                            (category: any, categoryIndex: number) => ({
                                id: category.id,
                                name: category.title,
                                displayId: `${code}.${String(categoryIndex + 1).padStart(2, "0")}`,
                            })
                        ),
                    };
                }
            );

            setGroups(mappedGroups);
        } catch (error) {
            console.error("FETCH GROUP ERROR:", error);
            alert(error instanceof Error ? error.message : "Gagal mengambil data group");
        } finally {
            setIsLoadingGroups(false);
        }
    };

    useEffect(() => {
        fetchGroups();
    }, []);

    // ADD GROUP
    const openAddGroup = () => {
        if (isAddingGroup || editingGroupId || addingCategoryGroupId || editingCategory) return;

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
        if (!newGroupName.trim()) return;

        try {
            const response = await fetch("/api/admin/groups", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: newGroupName.trim(),
                    order: groups.length,
                }),
            });

            const result = await parseResponse(response);

            if (!response.ok || !result?.success) {
                throw new Error(result?.message || "Gagal menambahkan group");
            }

            const newGroup: Group = {
                id: result.data.id,
                code: newGroupCode,
                name: result.data.title,
                order: result.data.order,
                categories: [],
            };

            setGroups((prev) => [...prev, newGroup]);
            cancelAddGroup();
            alert("Group berhasil ditambahkan!");
        } catch (error) {
            console.error("POST GROUP ERROR:", error);
            alert(error instanceof Error ? error.message : "Gagal menambahkan group");
        }
    };

    // EDIT GROUP
    const openEditGroup = (group: Group) => {
        if (isAddingGroup || addingCategoryGroupId || editingCategory) return;

        setEditingGroupId(group.id);
        setEditingGroupName(group.name);
    };

    const cancelEditGroup = () => {
        setEditingGroupId(null);
        setEditingGroupName("");
    };

    const saveGroup = async (groupId: string) => {
        if (!editingGroupName.trim()) return;

        try {
            const response = await fetch(`/api/admin/groups/${groupId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: editingGroupName.trim(),
                }),
            });

            const result = await parseResponse(response);

            if (!response.ok || !result?.success) {
                throw new Error(result?.message || "Gagal mengubah nama group");
            }

            setGroups((prev) =>
                prev.map((group) =>
                    group.id === groupId
                        ? { ...group, name: result.data.title }
                        : group
                )
            );

            cancelEditGroup();
            alert("Nama group berhasil diperbarui!");
        } catch (error) {
            console.error("PUT GROUP ERROR:", error);
            alert(error instanceof Error ? error.message : "Gagal mengubah nama group");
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
        if (isAddingGroup || editingGroupId || addingCategoryGroupId || editingCategory) return;

        setAddingCategoryGroupId(groupId);
        setNewCategoryName("");
    };

    const cancelAddCategory = () => {
        setAddingCategoryGroupId(null);
        setNewCategoryName("");
    };

    const saveNewCategory = async (groupId: string) => {
        const title = newCategoryName.trim();
        if (!title) return;

        try {
            const response = await fetch(`/api/admin/groups/${groupId}/categories`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title,
                    format: {},
                    calculationMethod: "Matrix",
                    calculation: null,
                }),
            });

            const result = await parseResponse(response);

            if (!response.ok || !result?.success) {
                throw new Error(result?.message || "Gagal menyimpan kategori");
            }

            setGroups((prev) =>
                prev.map((group) => {
                    if (group.id !== groupId) return group;

                    const newCategory: Category = {
                        id: result.data.id,
                        name: result.data.title,
                        displayId: getNextCategoryId(group),
                    };

                    return {
                        ...group,
                        categories: [...group.categories, newCategory],
                    };
                })
            );

            cancelAddCategory();
            alert("Kategori berhasil ditambahkan!");
        } catch (error) {
            console.error("POST CATEGORY ERROR:", error);
            alert(error instanceof Error ? error.message : "Gagal menambahkan kategori");
        }
    };

    // EDIT CATEGORY
    const openEditCategory = (groupId: string, category: Category) => {
        if (isAddingGroup || editingGroupId || addingCategoryGroupId || editingCategory) return;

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

    const saveCategory = async (groupId: string, categoryId: string) => {
        const title = editingCategoryName.trim();
        if (!title) return;

        try {
            const response = await fetch(
                `/api/admin/groups/${groupId}/categories/${categoryId}`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ title }),
                }
            );

            const result = await parseResponse(response);

            if (!response.ok || !result?.success) {
                throw new Error(result?.message || "Gagal mengubah kategori");
            }

            setGroups((prev) =>
                prev.map((group) =>
                    group.id === groupId
                        ? {
                              ...group,
                              categories: group.categories.map((category) =>
                                  category.id === categoryId
                                      ? { ...category, name: result.data.title }
                                      : category
                              ),
                          }
                        : group
                )
            );

            cancelEditCategory();
            alert("Kategori berhasil diperbarui!");
        } catch (error) {
            console.error("PUT CATEGORY ERROR:", error);
            alert(error instanceof Error ? error.message : "Gagal mengubah kategori");
        }
    };

    // DELETE CATEGORY
    const deleteCategory = (groupId: string, category: Category) => {
        setDeleteTarget({
            type: "category",
            groupId,
            categoryId: category.id,
            name: category.name,
        });
    };

    // CONFIRM DELETE
    const confirmDelete = async () => {
        if (!deleteTarget || isDeleting) return;

        setIsDeleting(true);

        try {
            const url =
                deleteTarget.type === "group"
                    ? `/api/admin/groups/${deleteTarget.groupId}`
                    : `/api/admin/groups/${deleteTarget.groupId}/categories/${deleteTarget.categoryId}`;

            const response = await fetch(url, { method: "DELETE" });
            const result = await parseResponse(response);

            if (!response.ok || !result?.success) {
                throw new Error(
                    result?.message ||
                    (deleteTarget.type === "group"
                        ? "Gagal menghapus group"
                        : "Gagal menghapus kategori")
                );
            }

            if (deleteTarget.type === "group") {
                setGroups((prev) =>
                    prev.filter((group) => group.id !== deleteTarget.groupId)
                );
                alert("Group berhasil dihapus!");
            } else {
                setGroups((prev) =>
                    prev.map((group) =>
                        group.id === deleteTarget.groupId
                            ? {
                                  ...group,
                                  categories: group.categories.filter(
                                      (category) => category.id !== deleteTarget.categoryId
                                  ),
                              }
                            : group
                    )
                );
                alert("Kategori berhasil dihapus!");
            }

            setDeleteTarget(null);
        } catch (error) {
            console.error("DELETE ERROR:", error);
            alert(error instanceof Error ? error.message : "Gagal menghapus data");
        } finally {
            setIsDeleting(false);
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
    };
}
