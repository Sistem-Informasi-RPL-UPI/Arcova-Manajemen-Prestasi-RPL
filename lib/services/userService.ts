import { prisma } from "@/lib/prisma";
import { CreateUserInput, User } from "@/types/user";

/**
 * Service Layer (Logika Bisnis & Akses Database)
 *
 * Best Practice:
 * - Jangan lakukan query database langsung di dalam file route handler (app/api/.../route.ts).
 * - Pisahkan ke file Service seperti ini agar:
 *   1. Reusable: Bisa dipanggil dari Route Handler, Server Actions, maupun Server Components.
 *   2. Maintainable: Perubahan schema atau logika bisnis hanya diedit di satu tempat.
 *   3. Testable: Mudah dibuatkan unit test tanpa bergantung pada HTTP Request/Response.
 */
export const userService = {
  /**
   * Mengambil semua user dari database Prisma
   */
  async getAllUsers(): Promise<User[]> {
    return await prisma.user.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });
  },

  /**
   * Mengambil user berdasarkan ID
   */
  async getUserById(id: number): Promise<User | null> {
    return await prisma.user.findUnique({
      where: { id },
    });
  },

  /**
   * Menambahkan user baru dengan validasi data
   */
  async createUser(input: CreateUserInput): Promise<User> {
    const name = input.name?.trim();
    const email = input.email?.trim().toLowerCase();

    // 1. Validasi input
    if (!name || name.length < 2) {
      throw new Error("Nama wajib diisi minimal 2 karakter.");
    }

    if (!email || !email.includes("@")) {
      throw new Error("Format alamat email tidak valid.");
    }

    // 2. Cek apakah email sudah terdaftar di database
    const existing = await prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      throw new Error("Email ini sudah digunakan oleh user lain.");
    }

    // 3. Simpan ke database melalui Prisma Client
    return await prisma.user.create({
      data: {
        name,
        email,
      },
    });
  },

  /**
   * Menghapus user berdasarkan ID
   */
  async deleteUser(id: number): Promise<boolean> {
    const existing = await prisma.user.findUnique({
      where: { id },
    });

    if (!existing) {
      return false;
    }

    await prisma.user.delete({
      where: { id },
    });

    return true;
  },
};
