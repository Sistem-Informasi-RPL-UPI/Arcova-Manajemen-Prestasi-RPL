
import { adminApiGuard } from "@/lib/admin-guard";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET: Mengambil semua kategori berdasarkan ID group
type Props = {
    params: Promise<{
        id: string;
    }>;
};

export async function GET(
    request: NextRequest,
    { params }: Props
) {
    const tolak = await adminApiGuard();
    if (tolak) return tolak;

    try {
        const { id } = await params;

        // Cek apakah group tersedia
        const group = await prisma.categoryGroup.findUnique({
            where: {
                id,
            },
        });

        if (!group) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Category group tidak ditemukan",
                },
                { status: 404 }
            );
        }

        // Ambil kategori berdasarkan groupId
        const categories = await prisma.category.findMany({
            where: {
                groupId: id,
            },
            orderBy: {
                title: "asc",
            },
        });

        return NextResponse.json({
            success: true,
            message: "Berhasil mengambil data kategori",
            data: categories,
        });
    } catch (error) {
        console.error("GET CATEGORY ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Gagal mengambil data kategori",
            },
            { status: 500 }
        );
    }
}
