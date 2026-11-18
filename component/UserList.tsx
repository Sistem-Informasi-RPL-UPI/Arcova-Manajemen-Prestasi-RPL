"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { User } from "@/types/user";

interface UserListProps {
  users: User[];
  isLoading: boolean;
  onUserDeleted: (id: number) => void;
}

export default function UserList({
  users,
  isLoading,
  onUserDeleted,
}: UserListProps) {
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (!confirm(`Apakah kamu yakin ingin menghapus user dengan ID ${id}?`)) {
      return;
    }

    setDeletingId(id);
    try {
      // Menggunakan helper global api.delete
      const result = await api.delete<{ deletedId: number }>(`/api/users/${id}`);

      if (!result.success) {
        throw new Error(result.error || "Gagal menghapus user.");
      }

      onUserDeleted(id);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menghapus user.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
          Daftar User (Hasil dari API)
        </h2>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
          {users.length} Data
        </span>
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-sm text-zinc-500 animate-pulse">
          Sedang mengambil data dari GET /api/users...
        </div>
      ) : users.length === 0 ? (
        <div className="py-12 text-center text-sm text-zinc-500">
          Belum ada data user di database. Tambahkan data lewat form di samping!
        </div>
      ) : (
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {users.map((user) => (
            <div
              key={user.id}
              className="py-3.5 flex items-center justify-between gap-4 transition-colors hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 px-2 rounded-lg"
            >
              <div className="min-w-0">
                <div className="font-medium text-sm text-zinc-900 dark:text-zinc-100 truncate">
                  {user.name}
                </div>
                <div className="text-xs text-zinc-500 truncate">{user.email}</div>
                <div className="text-[11px] text-zinc-400 mt-0.5">
                  ID: <span className="font-mono">#{user.id}</span>
                </div>
              </div>

              <button
                onClick={() => handleDelete(user.id)}
                disabled={deletingId === user.id}
                className="shrink-0 text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 font-medium px-2.5 py-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors disabled:opacity-50"
              >
                {deletingId === user.id ? "Menghapus..." : "Hapus"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
