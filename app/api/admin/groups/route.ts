import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-session";

// GET: Mengambil semua category group beserta kategorinya
export async function GET() {
    try {
        const auth = await requireAdminSession();
        if (auth.errorResponse) return auth.errorResponse;
        
        const [groups, groupedCounts] = await Promise.all([
            prisma.categoryGroup.findMany({
                orderBy: [
                    { order: "asc" },
                    { id: "asc" },
                ],
                include: {
                    categories: {
                        orderBy: [
                            { order: "asc" },
                            { title: "asc" },
                        ],
                    },
                },
            }),
            prisma.achievement.groupBy({
                by: ["categoryId"],
                _count: { _all: true },
            }),
        ]);

        const countMap = new Map(
            groupedCounts.map((row) => [row.categoryId, row._count._all])
        );

        const data = groups.map((group) => ({
            ...group,
            categories: group.categories.map((category) => ({
                ...category,
                achievementCount: countMap.get(category.id) ?? 0,
            })),
        }));

        return NextResponse.json({
            success: true,
            message: "Berhasil mengambil data category group",
            data,
        });
    } catch (error) {
        console.error("GET GROUP ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Gagal mengambil data category group",
            },
            { status: 500 }
        );
    }
}

// POST: Menambahkan category group
export async function POST(request: NextRequest) {
    try {
        const auth = await requireAdminSession();
        if (auth.errorResponse) return auth.errorResponse;

        const body = await request.json();

        const { title, order } = body;

        if (
            typeof title !== "string" ||
            !title.trim()
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Nama group wajib diisi",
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

        const nextOrder =
            order !== undefined
                ? Number(order)
                : (
                    (await prisma.categoryGroup.aggregate({
                        _max: {
                            order: true,
                        },
                    }))._max.order ?? -1
                ) + 1;

        const newGroup = await prisma.categoryGroup.create({
            data: {
                title: title.trim(),
                order: nextOrder,
            },
            include: {
                categories: true,
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Category group berhasil ditambahkan",
                data: newGroup,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST GROUP ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Gagal menambahkan category group",
            },
            { status: 500 }
        );
    }
}
