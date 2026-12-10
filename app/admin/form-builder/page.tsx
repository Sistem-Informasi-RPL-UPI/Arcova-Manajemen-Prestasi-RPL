"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  FormBuilder,
  type FormBuilderData,
  type GroupOption,
} from "@/component/form-builder";
import { api } from "@/lib/api";
import {
  emptyBuilder,
  toBuilder,
  validateBuilder, // <-- tambah ini
  toGroupOptions,
  toPayload,
  type ApiCategory,
  type ApiGroup,
} from "@/lib/builder-mapper";

interface Loaded {
  key: string; // kategori mana yang datanya dimuat
  initial: FormBuilderData;
}

function BuilderLoader() {
  const router = useRouter();
  const params = useSearchParams();
  const groupId = params.get("groupId");
  const categoryId = params.get("categoryId"); // kosong = mode buat baru
  const currentKey = `${groupId ?? ""}:${categoryId ?? "new"}`;

  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [groups, setGroups] = useState<GroupOption[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(data: FormBuilderData) {
    const invalid = validateBuilder(data);
      if (invalid) {
      alert(invalid);
      return;
    }
    const payload = toPayload(data);

    const res = categoryId
      ? await api.put<ApiCategory>(
          `/api/admin/groups/${groupId}/categories/${categoryId}`,
          payload
        )
      : await api.post<ApiCategory>(
          `/api/admin/groups/${data.groupId}/categories`,
          payload
        );

    if (!res.success) {
      alert(res.error || "Gagal menyimpan kategori.");
      return;
    }

    alert("Kategori berhasil disimpan.");
    router.push("/admin/manage/prestasi");
  }

  useEffect(() => {
    let ignore = false;
    setError(null);

    async function load() {
      try {
        const groupsRes = await api.get<ApiGroup[]>("/api/admin/groups");
        if (!groupsRes.success || !groupsRes.data) {
          throw new Error(groupsRes.error || "Gagal memuat group.");
        }
        const options = toGroupOptions(groupsRes.data);

        let data: FormBuilderData;

        if (categoryId && groupId) {
          // Mode edit
          const catRes = await api.get<ApiCategory[]>(
            `/api/admin/groups/${groupId}/categories`
          );
          if (!catRes.success || !catRes.data) {
            throw new Error(catRes.error || "Gagal memuat kategori.");
          }
          const category = catRes.data.find((c) => c.id === categoryId);
          if (!category) throw new Error("Kategori tidak ditemukan.");
          data = toBuilder(category);
        } else {
          // Mode buat baru
          data = emptyBuilder(groupId ?? options[0]?.id ?? "");
        }

        if (!ignore) {
          setGroups(options);
          setLoaded({ key: currentKey, initial: data });
        }
      } catch (e) {
        if (!ignore) setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [groupId, categoryId, currentKey]);

  if (error) return <p className="p-8 text-red-500">{error}</p>;

  // Data belum ada, atau masih data kategori sebelumnya: jangan tampilkan builder
  if (!loaded || loaded.key !== currentKey) {
    return <p className="p-8 text-gray-500">Memuat...</p>;
  }

  return (
    <FormBuilder
      key={loaded.key}
      initial={loaded.initial}
      groups={groups}
      backHref="/admin/manage/prestasi"
      onSave={handleSave}
    />
  );
}

export default function FormBuilderPage() {
  return (
    <Suspense fallback={<p className="p-8 text-gray-500">Memuat...</p>}>
      <BuilderLoader />
    </Suspense>
  );
}