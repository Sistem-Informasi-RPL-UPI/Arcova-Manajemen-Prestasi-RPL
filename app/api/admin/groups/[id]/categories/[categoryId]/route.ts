import { NextRequest, NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";
import { CalculationMethod, Prisma } from "@prisma/client";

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
    const tolak = await adminApiGuard();
    if (tolak) return tolak;

    try {
        const { id, categoryId } = await params;
        const body = await request.json();

        const { title, format, calculationMethod, calculation } = body;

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

        const updatedCategory = await prisma.category.update({
            where: {
                id: categoryId,
            },
            data: {
                ...(title !== undefined && { title: title.trim() }),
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
export async function DELETE(
    request: NextRequest,
    { params }: Props
) {
    const tolak = await adminApiGuard();
    if (tolak) return tolak;

    try {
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

        await prisma.category.delete({
            where: {
                id: categoryId,
            },
        });

        return NextResponse.json({
            success: true,
            message: "Category berhasil dihapus",
        });
    } catch (error) {
        console.error("DELETE CATEGORY ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message:
                    "Category tidak dapat dihapus karena masih digunakan oleh data prestasi",
            },
            { status: 409 }
        );
    }
}