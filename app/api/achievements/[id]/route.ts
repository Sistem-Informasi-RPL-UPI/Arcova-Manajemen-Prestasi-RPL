import { NextRequest, NextResponse } from "next/server";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { getCurrentNim } from "@/lib/auth-stub";

function gagal(message: string, status: number) {
  return NextResponse.json(
    { success: false, message, error: message },
    { status },
  );
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    if (!id) {
      return gagal("ID prestasi wajib diisi.", 400);
    }

    const hasil = await prisma.$transaction(async (tx) => {
      // Pastikan prestasi merupakan milik mahasiswa yang sedang login.
      const achievement = await tx.achievement.findFirst({
        where: {
          id,
          mahasiswa: {
            nim: getCurrentNim(),
          },
        },
        select: {
          id: true,
          poin: true,
          mahasiswaId: true,
          data: true,
        },
      });

      if (!achievement) {
        return null;
      }

      // Hapus data prestasi.
      await tx.achievement.delete({
        where: { id: achievement.id },
      });

      // Perbarui total prestasi dan poin mahasiswa.
      await tx.mahasiswaExtend.update({
        where: { id: achievement.mahasiswaId },
        data: {
          totalPrestasi: { decrement: 1 },
          poins: { decrement: achievement.poin },
        },
      });

      return achievement;
    });

    if (!hasil) {
      return gagal("Prestasi tidak ditemukan.", 404);
    }

    // Hapus file upload yang terkait dengan prestasi.
    const prefix = `/storage/uploads/${hasil.mahasiswaId}/`;

    if (hasil.data && typeof hasil.data === "object" && !Array.isArray(hasil.data)) {
      const data = hasil.data as Record<string, unknown>;

      const filePaths = Object.values(data)
        .filter(
          (value): value is string =>
            typeof value === "string" && value.startsWith(prefix),
        )
        .map((value) =>
          path.join(
            process.cwd(),
            "storage",
            "uploads",
            hasil.mahasiswaId,
            path.basename(value),
          ),
        );

      await Promise.all(
        filePaths.map((filePath) =>
          unlink(filePath).catch((error: NodeJS.ErrnoException) => {
            if (error.code !== "ENOENT") {
              console.error("Gagal menghapus file:", error);
            }
          }),
        ),
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Prestasi berhasil dihapus.",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("DELETE /api/achievements/[id] Error:", error);
    return gagal("Gagal menghapus prestasi.", 500);
  }
}