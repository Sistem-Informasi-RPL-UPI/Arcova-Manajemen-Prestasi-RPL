import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-session";
import { CalculationMethod, Prisma } from "@prisma/client";

type Props = {
    params: Promise<{ id: string }>;
};

// GET: Mengambil semua kategori dalam group
export async function GET(
    request: NextRequest,
    { params }: Props
) {
    try {
        const auth = await requireAdminSession();
        if (auth.errorResponse) return auth.errorResponse;

        const { id } = await params;

        const group = await prisma.categoryGroup.findUnique({
            where: { id },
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

        const categories = await prisma.category.findMany({
            where: { groupId: id },
            orderBy: [
                { order: "asc" },
                { title: "asc" },
            ],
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

// POST: Menambahkan kategori baru
export async function POST(
    request: NextRequest,
    { params }: Props
) {
    try {
        const auth = await requireAdminSession();
        if (auth.errorResponse) return auth.errorResponse;
        const { id } = await params;
        const body = await request.json();

        if (
            typeof body.title !== "string" ||
            !body.title.trim()
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Nama kategori wajib diisi",
                },
                { status: 400 }
            );
        }

        const group = await prisma.categoryGroup.findUnique({
            where: { id },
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

        const existingCategory = await prisma.category.findFirst({
            where: {
                groupId: id,
                title: body.title.trim(),
            },
        });

        if (existingCategory) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Nama kategori sudah digunakan pada group ini",
                },
                { status: 409 }
            );
        }

        // Tentukan urutan kategori berikutnya
        const lastCategory = await prisma.category.findFirst({
            where: { groupId: id },
            orderBy: [
                { order: "desc" },
                { id: "desc" },
            ],
        });

        const nextOrder = lastCategory
            ? lastCategory.order + 1
            : 0;

        const icon =
            typeof body.icon === "string" && /^[a-z0-9-]{1,50}$/.test(body.icon)
                ? body.icon
                : null;

        const newCategory = await prisma.category.create({
            data: {
                title: body.title.trim(),
                groupId: id,
                order: nextOrder,
                icon,
                isDisplayed:
                    typeof body.isDisplayed === "boolean"
                        ? body.isDisplayed
                        : false,
                format: body.format ?? {},
                calculationMethod: body.calculationMethod ?? "Matrix",
                ...(body.calculation !== undefined &&
                    body.calculation !== null && {
                        calculation: body.calculation,
                    }),
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Kategori berhasil ditambahkan",
                data: newCategory,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST CATEGORY ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Gagal menambahkan kategori",
            },
            { status: 500 }
        );
    }
}
