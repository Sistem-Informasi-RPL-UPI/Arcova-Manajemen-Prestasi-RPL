import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/lib/services/userService";
import { ApiResponse, CreateUserInput, User } from "@/types/user";

/**
 * Controller / Transport Layer (Route Handler Next.js)
 *
 * Best Practice:
 * - File route.ts HANYA bertugas menerima HTTP request, membaca query/body,
 *   memanggil Service yang sesuai, dan mengembalikan HTTP response.
 * - Tangani error dengan status code yang tepat (200, 201, 400, 500).
 */

// GET /api/users - Mengambil semua data user
export async function GET(): Promise<NextResponse<ApiResponse<User[]>>> {
  try {
    const users = await userService.getAllUsers();
    return NextResponse.json(
      {
        success: true,
        data: users,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/users Error:", error);
    const message =
      error instanceof Error ? error.message : "Terjadi kesalahan server.";
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}

// POST /api/users - Membuat user baru
export async function POST(
  request: NextRequest
): Promise<NextResponse<ApiResponse<User>>> {
  try {
    const body = (await request.json()) as CreateUserInput;

    // Panggil Service Layer
    const newUser = await userService.createUser(body);

    return NextResponse.json(
      {
        success: true,
        message: "User berhasil ditambahkan ke database.",
        data: newUser,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/users Error:", error);
    const message =
      error instanceof Error ? error.message : "Gagal menambahkan user.";
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 400 }
    );
  }
}
