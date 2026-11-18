"use client";

import { useEffect, useState } from "react";
import UserForm from "@/component/UserForm";
import UserList from "@/component/UserList";
import { api } from "@/lib/api";
import { User } from "@/types/user";

export default function Home() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Reload data manual menggunakan global api.get
  const reloadUsers = async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const result = await api.get<User[]>("/api/users");

      if (!result.success) {
        throw new Error(result.error || "Gagal mengambil data dari server.");
      }

      setUsers(result.data || []);
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setIsLoading(false);
    }
  };

  // Initial fetch saat komponen di-mount
  useEffect(() => {
    let ignore = false;

    async function initialFetch() {
      try {
        const result = await api.get<User[]>("/api/users");

        if (!ignore) {
          if (!result.success) {
            throw new Error(result.error || "Gagal mengambil data dari server.");
          }
          setUsers(result.data || []);
        }
      } catch (err) {
        if (!ignore) {
          setFetchError(
            err instanceof Error ? err.message : "Terjadi kesalahan saat memuat data."
          );
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    initialFetch();

    return () => {
      ignore = true;
    };
  }, []);

  // Callback saat user baru dibuat
  const handleUserAdded = (newUser: User) => {
    setUsers((prev) => [newUser, ...prev]);
  };

  // Callback saat user dihapus
  const handleUserDeleted = (deletedId: number) => {
    setUsers((prev) => prev.filter((u) => u.id !== deletedId));
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-12 px-4 sm:px-6 lg:px-8">
      <main className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <header className="border-b border-zinc-200 dark:border-zinc-800 pb-6">
          <div className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 mb-3">
            Next.js Fullstack Architecture with Prisma
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Setup Frontend & Backend API (Prisma)
          </h1>
          <p className="mt-2 text-base text-zinc-600 dark:text-zinc-400">
            Contoh arsitektur modular: Controller (Route Handler), Service Layer,
            Prisma Database Client, Helper Global Fetching, dan Frontend UI.
          </p>
        </header>

        {/* Error Alert */}
        {fetchError && (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-900 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="font-semibold block sm:inline mr-2">Error API:</span>
              <span>{fetchError}</span>
            </div>
            <button
              onClick={reloadUsers}
              className="underline font-medium hover:text-red-950 dark:hover:text-red-100 shrink-0 self-start sm:self-auto text-xs"
            >
              Coba lagi
            </button>
          </div>
        )}

        {/* Grid Konten: Form Tambah & List Data */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <UserForm onUserAdded={handleUserAdded} />
          <UserList
            users={users}
            isLoading={isLoading}
            onUserDeleted={handleUserDeleted}
          />
        </div>

        {/* Penjelasan Arsitektur & Best Practice */}
        <section className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 text-sm space-y-4">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            💡 Mengapa Memisahkan File (Best Practice)?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-zinc-600 dark:text-zinc-400">
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800">
              <span className="font-semibold text-zinc-900 dark:text-zinc-200 block mb-1">
                1. Route Handler (Transport Layer)
              </span>
              <code className="text-xs text-blue-600 dark:text-blue-400 font-mono">
                app/api/users/route.ts
              </code>
              <p className="mt-1 text-xs leading-relaxed">
                Hanya bertugas membaca HTTP Request (JSON/Params), memanggil Service, dan
                mengembalikan JSON Response + status code (200, 201, 400, 500).
              </p>
            </div>

            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800">
              <span className="font-semibold text-zinc-900 dark:text-zinc-200 block mb-1">
                2. Service Layer (Business Logic)
              </span>
              <code className="text-xs text-blue-600 dark:text-blue-400 font-mono">
                lib/services/userService.ts
              </code>
              <p className="mt-1 text-xs leading-relaxed">
                Menampung logika validasi (misal format email, cek duplikat) dan pemanggilan
                Prisma Client. Dapat dipakai ulang di Route Handler maupun Server Action.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800">
              <span className="font-semibold text-zinc-900 dark:text-zinc-200 block mb-1">
                3. Global Fetch Helper (Client-Side)
              </span>
              <code className="text-xs text-blue-600 dark:text-blue-400 font-mono">
                lib/api.ts
              </code>
              <p className="mt-1 text-xs leading-relaxed">
                Fungsi helper global untuk panggil API: <code className="font-mono">api.get()</code>, <code className="font-mono">api.post()</code>, <code className="font-mono">api.delete()</code> dengan auto JSON parsing dan error handling terpusat.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800">
              <span className="font-semibold text-zinc-900 dark:text-zinc-200 block mb-1">
                4. Data Transfer Object (DTO) & Types
              </span>
              <code className="text-xs text-blue-600 dark:text-blue-400 font-mono">
                types/user.ts
              </code>
              <p className="mt-1 text-xs leading-relaxed">
                Membuat kontrak interface yang jelas antara Frontend dan Backend sehingga
                autocompletion dan type-checking TypeScript berjalan rapi.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
