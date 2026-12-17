import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CalculationMethod, Prisma } from "@prisma/client";
import { requireAdminSession } from "@/lib/auth-session";

type Props = {
    params: Promise<{
        id: string;
        categoryId: string;
    }>;
};

// PUT: Mengubah category
export async function PUT(
    request: NextRequest,
    { params }: Props
) {
    try {
        const auth = await requireAdminSession();
        if (auth.errorResponse) return auth.errorResponse;

        const { id, categoryId } = await params;
        const body = await request.json();

        const { title, format, calculationMethod, calculation, isDisplayed, icon } = body;

        const existingCategory = await prisma.category.findFirst({
            where: {
                id: categoryId,
                groupId: id,
            },
        });

        if (!existingCategory) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Category tidak ditemukan",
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
            calculationMethod !== undefined &&
            !Object.values(CalculationMethod).includes(calculationMethod)
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Calculation method tidak valid",
                },
                { status: 400 }
            );
        }

        if (
            isDisplayed !== undefined &&
            typeof isDisplayed !== "boolean"
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "isDisplayed harus berupa boolean",
                },
                { status: 400 }
            );
        }

        if (
            icon !== undefined &&
            icon !== null &&
            (typeof icon !== "string" || !/^[a-z0-9-]{1,50}$/.test(icon))
        ) {
            return NextResponse.json(
                { success: false, message: "Ikon tidak valid" },
                { status: 400 }
            );
        }

        const updatedCategory = await prisma.category.update({
            where: {
                id: categoryId,
            },
            data: {
                ...(title !== undefined && { title: title.trim() }),
                ...(isDisplayed !== undefined && { isDisplayed }),
                ...(format !== undefined && {
                    format: format as Prisma.InputJsonValue,
                }),
                ...(calculationMethod !== undefined && {
                    calculationMethod,
                }),
                ...(calculation !== undefined && {
                    calculation:
                        calculation === null
                            ? Prisma.DbNull
                            : (calculation as Prisma.InputJsonValue),
                }),
                ...(icon !== undefined && { icon }),
            },
        });

        return NextResponse.json({
            success: true,
            message: "Category berhasil diperbarui",
            data: updatedCategory,
        });
    } catch (error) {
        console.error("UPDATE CATEGORY ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Gagal memperbarui category",
            },
            { status: 500 }
        );
    }
}

// DELETE: Menghapus category

// DELETE: Menghapus category dan merapikan urutannya
export async function DELETE(
    request: NextRequest,
    { params }: Props
) {
    try {
        const auth = await requireAdminSession();
        if (auth.errorResponse) return auth.errorResponse;

        const { id, categoryId } = await params;

        const existingCategory = await prisma.category.findFirst({
            where: {
                id: categoryId,
                groupId: id,
            },
        });

        if (!existingCategory) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Category tidak ditemukan",
                },
                { status: 404 }
            );
        }

        const achievementCount = await prisma.achievement.count({
            where: { categoryId },
        });

        if (achievementCount > 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: `Category tidak dapat dihapus karena masih digunakan oleh ${achievementCount} data prestasi`,
                },
                { status: 409 }
            );
        }

        // Hapus kategori yang dipilih
        await prisma.category.delete({
            where: { id: categoryId },
        });

        // Rapikan urutan kategori tersisa dalam group yang sama
        const remainingCategories = await prisma.category.findMany({
            where: { groupId: id },
            orderBy: [
                { order: "asc" },
                { title: "asc" },
                { id: "asc" },
            ],
            select: { id: true, order: true },
        });

        await Promise.all(
            remainingCategories
                .filter((category, index) => category.order !== index)
                .map((category, index) =>
                    prisma.category.update({
                        where: { id: category.id },
                        data: { order: index },
                    })
                )
        );

        return NextResponse.json({
            success: true,
            message: "Category berhasil dihapus dan urutan berhasil dirapikan",
        });
    } catch (error) {
        console.error("DELETE CATEGORY ERROR:", error);

        const code =
            typeof error === "object" && error !== null && "code" in error
                ? (error as { code?: string }).code
                : undefined;

        if (code === "P2003" || code === "P2014") {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "Category tidak dapat dihapus karena masih digunakan oleh data prestasi",
                },
                { status: 409 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: "Gagal menghapus category",
            },
            { status: 500 }
        );
    }
}
