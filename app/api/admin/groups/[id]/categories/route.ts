import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CalculationMethod, Prisma } from "@prisma/client";

type Props = {
    params: Promise<{
        id: string;
    }>;
};

// GET: Mengambil semua kategori berdasarkan ID group
export async function GET(
    request: NextRequest,
    { params }: Props
) {
    try {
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

// POST: Menambahkan kategori baru
export async function POST(
    request: NextRequest,
    { params }: Props
) {
    try {
        const { id } = await params;
        const body = await request.json();

        // Validasi nama kategori
        if (
            typeof body.title !== "string" ||
            body.title.trim().length === 0
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Nama kategori wajib diisi",
                },
                { status: 400 }
            );
        }

                // Validasi metode kalkulasi
        if (
            body.calculationMethod !== undefined &&
            !Object.values(CalculationMethod).includes(body.calculationMethod)
        ) {
            return NextResponse.json(
                { success: false, message: "Calculation method tidak valid" },
                { status: 400 }
            );
        }

        // Validasi bentuk format: harus { fields: [...] }
        // if (body.format !== undefined && !Array.isArray(body.format?.fields)) {
        //     return NextResponse.json(
        //         { success: false, message: "Format harus berbentuk { fields: [...] }" },
        //         { status: 400 }
        //     );
        // }

        // Cek apakah group tersedia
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

        // Cek apakah nama kategori sudah ada di group tersebut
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

        // Simpan kategori baru
        const newCategory = await prisma.category.create({
            data: {
                title: body.title.trim(),
                groupId: id,
                    format: Array.isArray(body.format?.fields)
                    ? body.format
                    : { fields: [] },
                calculationMethod: body.calculationMethod ?? "Matrix",
                ...(body.calculation != null && {
                    calculation: body.calculation as Prisma.InputJsonValue,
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
