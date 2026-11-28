
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("categoryId");

    if (!categoryId) {
      return NextResponse.json(
        {
          success: false,
          message: "categoryId wajib diisi.",
        },
        { status: 400 }
      );
    }

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      select: {
        id: true,
        title: true,
        format: true,
        calculationMethod: true,
        calculation: true,
      },
    });

    if (!category) {
      return NextResponse.json(
        {
          success: false,
          message: "Kategori tidak ditemukan.",
        },
        { status: 404 }
      );
    }

    const achievements = await prisma.achievement.findMany({
      where: {
        categoryId: categoryId,
      },
      select: {
        id: true,
        poin: true,
        identifierMonth: true,
        data: true,
        createdAt: true,
        mahasiswa: {
          select: {
            nim: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Data achievement berhasil diambil.",
        data: {
          category,
          achievements,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/achievements Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data achievement.",
      },
      { status: 500 }
    );
  }
}
