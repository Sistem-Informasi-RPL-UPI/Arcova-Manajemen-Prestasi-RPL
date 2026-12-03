
import { adminApiGuard } from "@/lib/admin-guard";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET: Mengambil semua category group beserta category
export async function GET() {
    const tolak = await adminApiGuard();
    if (tolak) return tolak;

    try {
        const groups = await prisma.categoryGroup.findMany({
            include: {
                categories: {
                    orderBy: {
                        title: "asc",
                    },
                },
            },
            orderBy: {
                order: "asc",
            },
        });

        return NextResponse.json({
            success: true,
            message: "Berhasil mengambil data category group",
            data: groups,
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
    const tolak = await adminApiGuard();
    if (tolak) return tolak;

    try {
        const body = await request.json();

        const title = body.title;
        const order = body.order;

        // Validasi title
        if (
            typeof title !== "string" ||
            title.trim().length === 0
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Nama group wajib diisi",
                },
                { status: 400 }
            );
        }

        // Validasi order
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

        // Cek order terakhir
        const lastGroup = await prisma.categoryGroup.aggregate({
            _max: {
                order: true,
            },
        });

        // Membuat group baru
        const newGroup = await prisma.categoryGroup.create({
            data: {
                title: title.trim(),
                order:
                    order !== undefined
                        ? Number(order)
                        : (lastGroup._max.order ?? -1) + 1,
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
