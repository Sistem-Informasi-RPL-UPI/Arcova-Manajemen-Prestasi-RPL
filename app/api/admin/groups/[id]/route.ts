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

        const achievementCount = await prisma.achievement.count({
            where: {
                category: {
                    groupId: id,
                },
            },
        });

        if (achievementCount > 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: `Group tidak dapat dihapus karena masih terdapat ${achievementCount} data prestasi yang terhubung`,
                },
                { status: 409 }
            );
        }

        // Hapus group yang dipilih
        await prisma.categoryGroup.delete({
            where: { id },
        });

        // Rapikan order group yang tersisa
        const remainingGroups = await prisma.categoryGroup.findMany({
            orderBy: [
                { order: "asc" },
                { id: "asc" },
            ],
            select: { id: true, order: true },
        });

        await Promise.all(
            remainingGroups
                .filter((group, index) => group.order !== index)
                .map((group, index) =>
                    prisma.categoryGroup.update({
                        where: { id: group.id },
                        data: { order: index },
                    })
                )
        );

        return NextResponse.json({
            success: true,
            message: "Category group berhasil dihapus dan urutan berhasil dirapikan",
        });
    } catch (error) {
        console.error("DELETE GROUP ERROR:", error);

        const code =
            typeof error === "object" && error !== null && "code" in error
                ? (error as { code?: string }).code
                : undefined;

        if (code === "P2003" || code === "P2014") {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "Group tidak dapat dihapus karena terdapat data prestasi yang masih terhubung",
                },
                { status: 409 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: "Gagal menghapus category group",
            },
            { status: 500 }
        );
    }
}
