import { NextRequest, NextResponse } from "next/server";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-session";
import { deleteBlobFileByUrl, isManagedBlobUrl } from "@/lib/blob-upload";

type Props = {
  params: Promise<{
    id: string;
    categoryId: string;
  }>;
};

/** DELETE: Menghapus seluruh data prestasi pada kategori tertentu dan memperbarui poin mahasiswa. */
export async function DELETE(_request: NextRequest, { params }: Props) {
  try {
    const auth = await requireAdminSession();
    if (auth.errorResponse) return auth.errorResponse;

    const { id, categoryId } = await params;

    const existingCategory = await prisma.category.findFirst({
      where: { id: categoryId, groupId: id },
      select: { id: true, title: true },
    });

    if (!existingCategory) {
      return NextResponse.json(
        { success: false, message: "Category tidak ditemukan" },
        { status: 404 },
      );
    }

    const achievements = await prisma.achievement.findMany({
      where: { categoryId },
      select: {
        id: true,
        mahasiswaId: true,
        poin: true,
        data: true,
      },
    });

    if (achievements.length === 0) {
      return NextResponse.json({
        success: true,
        message: "Tidak ada data prestasi pada kategori ini.",
        data: { deletedCount: 0 },
      });
    }

    // Hitung total pengurangan per mahasiswa agar totalPrestasi dan poins tetap akurat.
    const perMahasiswa = new Map<string, { count: number; poin: number }>();
    for (const item of achievements) {
      const current = perMahasiswa.get(item.mahasiswaId) ?? { count: 0, poin: 0 };
      current.count += 1;
      current.poin += item.poin;
      perMahasiswa.set(item.mahasiswaId, current);
    }

    await prisma.$transaction(async (tx) => {
      await tx.achievement.deleteMany({
        where: { categoryId },
      });

      const affectedIds = Array.from(perMahasiswa.keys());
      const mahasiswaRows = await tx.mahasiswaExtend.findMany({
        where: { id: { in: affectedIds } },
        select: { id: true, totalPrestasi: true, poins: true },
      });

      for (const m of mahasiswaRows) {
        const delta = perMahasiswa.get(m.id);
        if (!delta) continue;
        await tx.mahasiswaExtend.update({
          where: { id: m.id },
          data: {
            totalPrestasi: Math.max(0, m.totalPrestasi - delta.count),
            poins: Math.max(0, m.poins - delta.poin),
          },
        });
      }
    });

    // Bersihkan file lampiran (Vercel Blob maupun file lokal lama).
    const blobUrls: string[] = [];
    const localPaths: string[] = [];

    for (const item of achievements) {
      if (!item.data || typeof item.data !== "object" || Array.isArray(item.data)) {
        continue;
      }
      const prefix = `/storage/uploads/${item.mahasiswaId}/`;
      for (const value of Object.values(item.data as Record<string, unknown>)) {
        if (typeof value !== "string") continue;
        if (isManagedBlobUrl(value)) {
          blobUrls.push(value);
        } else if (value.startsWith(prefix)) {
          localPaths.push(
            path.join(
              process.cwd(),
              "storage",
              "uploads",
              item.mahasiswaId,
              path.basename(value),
            ),
          );
        }
      }
    }

    await Promise.all([
      ...Array.from(new Set(blobUrls)).map((url) => deleteBlobFileByUrl(url)),
      ...Array.from(new Set(localPaths)).map((filePath) =>
        unlink(filePath).catch((err: NodeJS.ErrnoException) => {
          if (err.code !== "ENOENT") {
            console.error("Gagal menghapus file lokal:", err);
          }
        }),
      ),
    ]);

    return NextResponse.json({
      success: true,
      message: `Berhasil menghapus ${achievements.length} data prestasi dari kategori "${existingCategory.title}".`,
      data: { deletedCount: achievements.length },
    });
  } catch (error) {
    console.error("CLEAR CATEGORY ACHIEVEMENTS ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Gagal menghapus data prestasi pada kategori" },
      { status: 500 },
    );
  }
}
