import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/lib/services/userService";
import { ApiResponse } from "@/types/user";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * DELETE /api/users/[id]
 * Menghapus user berdasarkan ID
 *
 * Catatan Next.js 15+:
 * params bersifat asynchronous (Promise) sehingga wajib menggunakan `await params`.
 */
export async function DELETE(
  _request: NextRequest,
  context: RouteContext
): Promise<NextResponse<ApiResponse<{ deletedId: number }>>> {
  try {
    const { id } = await context.params;
    const userId = parseInt(id, 10);

    if (isNaN(userId)) {
      return NextResponse.json(
        {
          success: false,
          error: "ID user tidak valid.",
        },
        { status: 400 }
      );
    }

    const success = await userService.deleteUser(userId);

    if (!success) {
      return NextResponse.json(
        {
          success: false,
          error: "User tidak ditemukan.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "User berhasil dihapus.",
        data: { deletedId: userId },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE /api/users/[id] Error:", error);
    const message =
      error instanceof Error ? error.message : "Gagal menghapus user.";
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}
