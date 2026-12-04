import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-session";

type Props = {
    params: Promise<{ id: string }>;
};

// PUT: Mengubah group
export async function PUT(
    request: NextRequest,
    { params }: Props
) {
    try {
        const auth = await requireAdminSession();
        if (auth.errorResponse) return auth.errorResponse;

        const { id } = await params;
        const body = await request.json();
        const { title, order } = body;

        const existingGroup = await prisma.categoryGroup.findUnique({
            where: { id },
        });

        if (!existingGroup) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Category group tidak ditemukan",
                },
                { status: 404 }
            );
        }

        if (
            title !== undefined &&
            (typeof title !== "string" || !title.trim())
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Title tidak boleh kosong",
                },
                { status: 400 }
            );
        }

        if (
            order !== undefined &&
            (!Number.isInteger(Number(order)) || Number(order) < 0)
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Order harus berupa angka bulat positif",
                },
                { status: 400 }
            );
        }

        const updatedGroup = await prisma.categoryGroup.update({
            where: { id },
            data: {
                ...(title !== undefined && { title: title.trim() }),
                ...(order !== undefined && { order: Number(order) }),
            },
            include: {
                categories: true,
            },
        });

        return NextResponse.json({
            success: true,
            message: "Category group berhasil diperbarui",
            data: updatedGroup,
        });
    } catch (error) {
        console.error("UPDATE GROUP ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Gagal memperbarui category group",
            },
            { status: 500 }
        );
    }
}

// DELETE: Menghapus group
export async function DELETE(
    request: NextRequest,
    { params }: Props
) {
    try {
        const auth = await requireAdminSession();
        if (auth.errorResponse) return auth.errorResponse;

        const { id } = await params;

        const existingGroup = await prisma.categoryGroup.findUnique({
            where: { id },
        });

        if (!existingGroup) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Category group tidak ditemukan",
                },
                { status: 404 }
            );
        }

        await prisma.$transaction(async (tx) => {
            // Hapus group yang dipilih
            await tx.categoryGroup.delete({
                where: { id },
            });

            // Ambil semua group yang tersisa sesuai urutan
            const remainingGroups = await tx.categoryGroup.findMany({
                orderBy: [
                    { order: "asc" },
                    { id: "asc" },
                ],
            });

            // Rapikan order menjadi 0, 1, 2, 3, ...
            for (const [index, group] of remainingGroups.entries()) {
                await tx.categoryGroup.update({
                    where: { id: group.id },
                    data: { order: index },
                });
            }
        });

        return NextResponse.json({
            success: true,
            message: "Category group berhasil dihapus dan urutan berhasil dirapikan",
        });
    } catch (error) {
        console.error("DELETE GROUP ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message:
                    "Group tidak dapat dihapus karena terdapat data prestasi yang masih terhubung",
            },
            { status: 409 }
        );
    }
}
