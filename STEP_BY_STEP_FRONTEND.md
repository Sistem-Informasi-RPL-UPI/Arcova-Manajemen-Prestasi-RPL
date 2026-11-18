# Panduan Step-by-Step: Membuat Page Baru & Integrasi Frontend ke API di Next.js

Panduan ini menjelaskan cara membuat halaman (*page*) baru di Next.js App Router, menggunakan helper fetching global (`api.get`, `api.post`, `api.delete`), dan mengintegrasikannya dengan backend API secara interaktif.

---

## Daftar Isi
1. [Konsep Routing di Next.js App Router](#1-konsep-routing-di-nextjs-app-router)
2. [Helper Fetching Global (`lib/api.ts`)](#2-helper-fetching-global-libapits)
3. [Langkah 1: Membuat Halaman Baru](#langkah-1-membuat-halaman-baru)
4. [Langkah 2: Mengambil Data dari API (GET Data)](#langkah-2-mengambil-data-dari-api-get-data)
5. [Langkah 3: Mengirim Data ke API (Form Submit / POST)](#langkah-3-mengirim-data-ke-api-form-submit--post)
6. [Langkah 4: Menghapus Data (DELETE Request)](#langkah-4-menghapus-data-delete-request)
7. [Langkah 5: Memecah Komponen agar Bersih (*Modular Components*)](#langkah-5-memecah-komponen-agar-bersih-modular-components)

---

## 1. Konsep Routing di Next.js App Router

Di Next.js App Router, URL halaman ditentukan oleh **struktur folder** di dalam direktori `app/`:

| Path File di Project | URL di Browser |
|---|---|
| `app/page.tsx` | `http://localhost:3000/` (Homepage) |
| `app/users/page.tsx` | `http://localhost:3000/users` |
| `app/dashboard/page.tsx` | `http://localhost:3000/dashboard` |
| `app/users/[id]/page.tsx` | `http://localhost:3000/users/1` (Dynamic) |

> **Aturan Wajib:** Nama file untuk halaman tampilan harus selalu bernama **`page.tsx`** atau **`page.jsx`**.

---

## 2. Helper Fetching Global (`lib/api.ts`)

Project ini telah dilengkapi dengan helper fetching global di `lib/api.ts`. Helper ini membungkus `fetch` bawaan dengan keuntungan:
1. **Otomatis Header JSON:** Tidak perlu mengetik `"Content-Type": "application/json"` berulang-ulang.
2. **Otomatis Parsing JSON:** Hasil langsung berupa objek JavaScript.
3. **Penanganan Error Terpusat:** Error HTTP (400, 500) maupun error jaringan langsung ditangkap rapi.
4. **Type-Safe:** Mendukung generic type TypeScript `<T>`.

### Contoh Cara Penggunaan:
```typescript
import { api } from "@/lib/api";

// 1. GET Request
const result = await api.get<User[]>("/api/users");

// 2. POST Request
const result = await api.post<User>("/api/users", { name: "Budi", email: "budi@mail.com" });

// 3. PUT Request
const result = await api.put<User>("/api/users/1", { name: "Budi Updated" });

// 4. DELETE Request
const result = await api.delete("/api/users/1");
```

---

## Langkah 1: Membuat Halaman Baru

Misalkan kita ingin membuat halaman baru di URL `/users`:

1. Buat folder baru: `app/users/`
2. Buat file `page.tsx` di dalamnya: `app/users/page.tsx`

```tsx
// app/users/page.tsx
"use client"; // Tambahkan ini jika halaman memerlukan state, effect, atau event handler

export default function UsersPage() {
  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-2xl font-bold">Manajemen User</h1>
      <p className="text-gray-600 mt-2">Daftar user dari database.</p>
    </div>
  );
}
```

---

## Langkah 2: Mengambil Data dari API (GET Data)

Gunakan `useEffect` dan state React untuk mengambil data saat halaman dibuka:

```tsx
// app/users/page.tsx
"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { User } from "@/types/user";

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadUsers() {
      try {
        // Panggil endpoint GET /api/users
        const result = await api.get<User[]>("/api/users");

        if (!ignore) {
          if (!result.success || !result.data) {
            throw new Error(result.error || "Gagal memuat data.");
          }
          setUsers(result.data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadUsers();

    return () => {
      ignore = true; // Cleanup untuk mencegah memory leak / render ganda
    };
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Daftar User</h1>

      {isLoading && <p className="text-gray-500">Sedang memuat data...</p>}
      {error && <p className="text-red-500">{error}</p>}

      <ul className="divide-y divide-gray-200">
        {users.map((user) => (
          <li key={user.id} className="py-3">
            <p className="font-semibold">{user.name}</p>
            <p className="text-sm text-gray-500">{user.email}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

---

## Langkah 3: Mengirim Data ke API (Form Submit / POST)

Buat form input untuk mengirimkan data ke `POST /api/users`. Setelah sukses, tambahkan data baru ke state lokal agar tampilan langsung ter-update tanpa perlu reload halaman.

```tsx
// component/UserForm.tsx
"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { User } from "@/types/user";

interface UserFormProps {
  onUserAdded: (newUser: User) => void;
}

export default function UserForm({ onUserAdded }: UserFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      // Panggil POST /api/users melalui helper global
      const result = await api.post<User>("/api/users", { name, email });

      if (!result.success || !result.data) {
        throw new Error(result.error || "Gagal menyimpan data.");
      }

      // Beritahu parent component bahwa data baru sudah ada
      onUserAdded(result.data);

      // Reset form
      setName("");
      setEmail("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 border rounded-xl space-y-3">
      <h3 className="font-bold">Tambah Data</h3>

      {errorMsg && <p className="text-sm text-red-500">{errorMsg}</p>}

      <input
        type="text"
        placeholder="Nama"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full p-2 border rounded"
        required
      />

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full p-2 border rounded"
        required
      />

      <button
        type="submit"
        disabled={isSubmitting}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {isSubmitting ? "Menyimpan..." : "Kirim"}
      </button>
    </form>
  );
}
```

---

## Langkah 4: Menghapus Data (DELETE Request)

Saat tombol hapus diklik, panggil endpoint `DELETE /api/users/[id]` dan filter state lokal:

```tsx
const handleDelete = async (id: number) => {
  if (!confirm("Yakin ingin menghapus?")) return;

  try {
    // Panggil helper api.delete
    const result = await api.delete(`/api/users/${id}`);

    if (!result.success) {
      throw new Error(result.error || "Gagal menghapus user.");
    }

    // Hapus dari state lokal
    setUsers((prev) => prev.filter((user) => user.id !== id));
  } catch (err) {
    alert(err instanceof Error ? err.message : "Gagal menghapus.");
  }
};
```

---

## Langkah 5: Memecah Komponen agar Bersih (*Modular Components*)

Pindahkan komponen-komponen kecil ke dalam folder `component/`:

- `component/UserForm.tsx` (Form tambah)
- `component/UserList.tsx` (List data & tombol aksi)

Kemudian satukan di `app/page.tsx`:

```tsx
// app/page.tsx
"use client";

import { useEffect, useState } from "react";
import UserForm from "@/component/UserForm";
import UserList from "@/component/UserList";
import { api } from "@/lib/api";
import { User } from "@/types/user";

export default function Home() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Ambil data dari API
  useEffect(() => {
    api.get<User[]>("/api/users").then((res) => {
      if (res.success && res.data) setUsers(res.data);
      setIsLoading(false);
    });
  }, []);

  return (
    <main className="max-w-4xl mx-auto p-8 space-y-6">
      <h1 className="text-3xl font-bold">Aplikasi Fullstack Next.js</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Form Tambah */}
        <UserForm onUserAdded={(user) => setUsers((prev) => [user, ...prev])} />

        {/* List Data */}
        <UserList
          users={users}
          isLoading={isLoading}
          onUserDeleted={(id) => setUsers((prev) => prev.filter((u) => u.id !== id))}
        />
      </div>
    </main>
  );
}
```
---

## Tips Integrasi Frontend & Backend

1. **Gunakan generic type `<T>`**: Selalu tentukan tipe data yang diharapkan saat memanggil API (contoh: `api.get<User[]>`). Ini memberikan fitur autocompletion dan meminimalisir typo.
2. **Optimistic / Reactive Update**: Saat data berhasil ditambahkan atau dihapus, update state array React (`setUsers`) alih-alih me-reload browser (`window.location.reload()`). Hal ini membuat aplikasi terasa instan dan modern (*Single Page Application experience*).
