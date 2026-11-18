# Panduan Step-by-Step: Membuat Backend API di Next.js (App Router + Prisma)

Panduan ini menjelaskan langkah demi langkah cara membuat REST API di Next.js menggunakan **Prisma ORM** dengan menerapkan arsitektur bersih (*Separation of Concerns*). 

---

## Daftar Isi
1. [Arsitektur & Konsep Pemisahan Layer](#1-arsitektur--konsep-pemisahan-layer)
2. [Langkah 1: Menyiapkan Model di Prisma Schema](#langkah-1-menyiapkan-model-di-prisma-schema)
3. [Langkah 2: Membuat Prisma Client Singleton](#langkah-2-membuat-prisma-client-singleton)
4. [Langkah 3: Mendefinisikan Tipe Data (DTO & Types)](#langkah-3-mendefinisikan-tipe-data-dto--types)
5. [Langkah 4: Membuat Service Layer (Business Logic & Query)](#langkah-4-membuat-service-layer-business-logic--query)
6. [Langkah 5: Membuat Route Handler (Controller / Endpoint)](#langkah-5-membuat-route-handler-controller--endpoint)
7. [Langkah 6: Dynamic Route (Parameter `[id]`)](#langkah-6-dynamic-route-parameter-id)
8. [Testing Endpoint API](#testing-endpoint-api)

---

## 1. Arsitektur & Konsep Pemisahan Layer

### ❌ Kesalahan Umum (Anti-Pattern):
Menuliskan semua kode di dalam 1 file `app/api/users/route.ts`:
- Inisialisasi koneksi database di dalam handler.
- Query SQL / Prisma langsung di dalam handler.
- Validasi data bisnis yang panjang di dalam handler.
- Format response yang tidak konsisten.

**Akibatnya:** Kode sulit dibaca, sulit diuji (*unit test*), tidak bisa dipakai ulang di Server Action / Server Component, dan berpotensi menyebabkan kebocoran koneksi database (*connection pool exhaustion*).

### ✅ Best Practice (Pola 4 Layer):
```text
┌──────────────────────────────────────────────────────┐
│  1. Route Handler (app/api/...)                      │  <-- Menangani HTTP Request & Response
└──────────────────────────┬───────────────────────────┘
                           │ Memanggil
┌──────────────────────────▼───────────────────────────┐
│  2. Service Layer (lib/services/...)                 │  <-- Logika bisnis & validasi data
└──────────────────────────┬───────────────────────────┘
                           │ Memanggil
┌──────────────────────────▼───────────────────────────┐
│  3. Database Client (lib/prisma.ts)                  │  <-- Eksekusi query ke database
└──────────────────────────────────────────────────────┘
                           ▲
       Menggunakan kontrak │
┌──────────────────────────┴───────────────────────────┐
│  4. Data Types & DTO (types/...)                     │  <-- Type-safe TypeScript
└──────────────────────────────────────────────────────┘
```

---

## Langkah 1: Menyiapkan Model di Prisma Schema

Buka file `prisma/schema.prisma`. Tambahkan model database yang ingin kamu buat (misal: model `Product` atau `User`):

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql" // Sesuaikan dengan DB kamu (mysql/postgresql/sqlite)
}

model User {
  id        Int      @id @default(autoincrement())
  name      String
  email     String   @unique
  createdAt DateTime @default(now())
}
```

Setelah mengubah skema:
1. Sinkronisasi tabel ke database:
   ```bash
   npx prisma db push
   ```
2. Generate tipe Prisma Client terbaru:
   ```bash
   npx prisma generate
   ```

---

## Langkah 2: Membuat Prisma Client Singleton

Next.js memiliki fitur *Fast Refresh / Hot-Reload* di mode development. Jika kita membuat instance `new PrismaClient()` biasa, koneksi baru akan dibuat setiap kali kita menyimpan file, sehingga membuat database *overload*.

Buat file `lib/prisma.ts`:

```typescript
// lib/prisma.ts
import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient(): PrismaClient {
  const connectionString =
    process.env.DATABASE_URL || "mysql://root:@localhost:3306/nama_database";
  const adapter = new PrismaMariaDb(connectionString);

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });
}

// Gunakan instance yang sudah ada di globalThis jika ada
export const prisma = globalForPrisma.prisma ?? createPrismaClient();

// Simpan ke globalThis jika dalam mode development
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
```

---

## Langkah 3: Mendefinisikan Tipe Data (DTO & Types)

Buat kontrak data agar request dan response seragam dan type-safe.
Buat file `types/user.ts`:

```typescript
// types/user.ts

// Tipe entitas User dari database
export interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string | Date;
}

// DTO untuk input pembuatan User baru
export interface CreateUserInput {
  name: string;
  email: string;
}

// Standar format response JSON dari API
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}
```

---

## Langkah 4: Membuat Service Layer (Business Logic & Query)

Service Layer memisahkan seluruh query database dan aturan bisnis dari HTTP transport.
Buat file `lib/services/userService.ts`:

```typescript
// lib/services/userService.ts
import { prisma } from "@/lib/prisma";
import { CreateUserInput, User } from "@/types/user";

export const userService = {
  // 1. Ambil semua user
  async getAllUsers(): Promise<User[]> {
    return await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
    });
  },

  // 2. Ambil user berdasarkan ID
  async getUserById(id: number): Promise<User | null> {
    return await prisma.user.findUnique({
      where: { id },
    });
  },

  // 3. Tambah user baru (dengan validasi bisnis)
  async createUser(input: CreateUserInput): Promise<User> {
    const name = input.name?.trim();
    const email = input.email?.trim().toLowerCase();

    // Validasi input
    if (!name || name.length < 2) {
      throw new Error("Nama wajib diisi minimal 2 karakter.");
    }
    if (!email || !email.includes("@")) {
      throw new Error("Format alamat email tidak valid.");
    }

    // Cek duplikasi email
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new Error("Email ini sudah digunakan.");
    }

    // Query simpan data
    return await prisma.user.create({
      data: { name, email },
    });
  },

  // 4. Hapus user
  async deleteUser(id: number): Promise<boolean> {
    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) return false;

    await prisma.user.delete({ where: { id } });
    return true;
  },
};
```

---

## Langkah 5: Membuat Route Handler (Controller / Endpoint)

Di Next.js App Router, endpoint API dibuat menggunakan file khusus bernama `route.ts`.

### Struktur URL:
Folder `app/api/users/route.ts` menghasilkan URL:  
`http://localhost:3000/api/users`

```typescript
// app/api/users/route.ts
import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/lib/services/userService";
import { ApiResponse, CreateUserInput, User } from "@/types/user";

// GET /api/users
export async function GET(): Promise<NextResponse<ApiResponse<User[]>>> {
  try {
    const users = await userService.getAllUsers();
    return NextResponse.json(
      { success: true, data: users },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Terjadi kesalahan server.";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

// POST /api/users
export async function POST(
  request: NextRequest
): Promise<NextResponse<ApiResponse<User>>> {
  try {
    // 1. Parsing body JSON dari client
    const body = (await request.json()) as CreateUserInput;

    // 2. Panggil service
    const newUser = await userService.createUser(body);

    // 3. Return response sukses (201 Created)
    return NextResponse.json(
      {
        success: true,
        message: "User berhasil dibuat.",
        data: newUser,
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal membuat user.";
    return NextResponse.json(
      { success: false, error: message },
      { status: 400 } // 400 Bad Request jika validasi gagal
    );
  }
}
```

---

## Langkah 6: Dynamic Route (Parameter `[id]`)

Untuk endpoint yang membutuhkan ID di URL (seperti `DELETE /api/users/1` atau `GET /api/users/1`):
1. Buat folder dengan tanda kurung siku: `app/api/users/[id]/`
2. Buat file `route.ts` di dalamnya: `app/api/users/[id]/route.ts`

> **PENTING (Next.js 15+ & 16):**  
> `context.params` sekarang bersifat **asynchronous (Promise)**, sehingga wajib menggunakan `await context.params`.

```typescript
// app/api/users/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/lib/services/userService";
import { ApiResponse } from "@/types/user";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// DELETE /api/users/[id]
export async function DELETE(
  _request: NextRequest,
  context: RouteContext
): Promise<NextResponse<ApiResponse<{ deletedId: number }>>> {
  try {
    // 1. Wajib await params di Next.js versi terbaru
    const { id } = await context.params;
    const userId = parseInt(id, 10);

    if (isNaN(userId)) {
      return NextResponse.json(
        { success: false, error: "ID tidak valid." },
        { status: 400 }
      );
    }

    // 2. Panggil service untuk menghapus data
    const isDeleted = await userService.deleteUser(userId);

    if (!isDeleted) {
      return NextResponse.json(
        { success: false, error: "Data tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Data berhasil dihapus.",
        data: { deletedId: userId },
      },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal menghapus data.";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
```

---

## Testing Endpoint API

Setelah backend siap, kamu bisa mengujinya menggunakan Postman, Thunder Client (ekstensi VS Code), atau terminal:

1. **GET Users:**
   ```bash
   curl http://localhost:3000/api/users
   ```

2. **POST User Baru:**
   ```bash
   curl -X POST http://localhost:3000/api/users \
     -H "Content-Type: application/json" \
     -d "{\"name\":\"Ahmad Fauzi\",\"email\":\"ahmad@example.com\"}"
   ```

3. **DELETE User:**
   ```bash
   curl -X DELETE http://localhost:3000/api/users/1
   ```
