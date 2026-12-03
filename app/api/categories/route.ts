
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { nimAtauTolak } from "@/lib/auth-mahasiswa";

export async function GET() {
  try {
    const nim = await nimAtauTolak();
    if (typeof nim !== "string") return nim;

    const categories = await prisma.category.findMany({
      select: {
        id: true,
        title: true,
        format: true,
        calculationMethod: true,
        calculation: true,
        group: {
          select: {
            id: true,
            title: true,
            order: true,
          },
        },
        _count: {
          select: {
            achievements: {
              where: {
                mahasiswa: {
                  nim,
                },
              },
            },
          },
        },
      },
      orderBy: [
        { group: { order: "asc" } },
        { title: "asc" },
      ],
    });

    return NextResponse.json(
      {
        success: true,
        message: "Kategori berhasil diambil.",
        data: categories,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/categories Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data kategori.",
      },
      { status: 500 }
    );
  }
}
