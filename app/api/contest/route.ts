
import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-session";

// GET: Mengambil semua data contest
export async function GET() {
  try {
    const auth = await requireAdminSession();
    if (auth.errorResponse) return auth.errorResponse;

    const contests = await prisma.contest.findMany({
      orderBy: {
        deadline: "asc",
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Data contest berhasil diambil.",
        data: contests,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/contest:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data contest.",
      },
      { status: 500 }
    );
  }
}

// POST: Menambahkan contest baru
export async function POST(request: NextRequest) {
  let filePath: string | null = null;

  try {
    const auth = await requireAdminSession();
    if (auth.errorResponse) return auth.errorResponse;

    const formData = await request.formData();

    const title = formData.get("title");
    const deadline = formData.get("deadline");
    const link = formData.get("link");
    const thumbnail = formData.get("thumbnail");

    // Validasi input
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof deadline !== "string" ||
      !deadline ||
      typeof link !== "string" ||
      !link.trim() ||
      !(thumbnail instanceof File) ||
      thumbnail.size === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Semua data contest dan thumbnail wajib diisi.",
        },
        { status: 400 }
      );
    }

    // Validasi tanggal
    const deadlineDate = new Date(deadline);

    if (Number.isNaN(deadlineDate.getTime())) {
      return NextResponse.json(
        {
          success: false,
          message: "Format deadline tidak valid.",
        },
        { status: 400 }
      );
    }

    // Validasi link
    let validLink: URL;

    try {
      validLink = new URL(link);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Link contest tidak valid.",
        },
        { status: 400 }
      );
    }

    if (!["http:", "https:"].includes(validLink.protocol)) {
      return NextResponse.json(
        {
          success: false,
          message: "Link harus menggunakan HTTP atau HTTPS.",
        },
        { status: 400 }
      );
    }

    // Validasi thumbnail
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(thumbnail.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Thumbnail harus berupa JPG, PNG, atau WEBP.",
        },
        { status: 400 }
      );
    }

    const maxSize = 5 * 1024 * 1024;

    if (thumbnail.size > maxSize) {
      return NextResponse.json(
        {
          success: false,
          message: "Ukuran thumbnail maksimal 5 MB.",
        },
        { status: 400 }
      );
    }

    // Simpan thumbnail
    const uploadDir = path.join(
      process.cwd(),
      "public",
      "uploads",
      "contest"
    );

    await mkdir(uploadDir, { recursive: true });

    const extension =
      thumbnail.type === "image/jpeg"
        ? ".jpg"
        : thumbnail.type === "image/png"
          ? ".png"
          : ".webp";

    const fileName = `${randomUUID()}${extension}`;
    filePath = path.join(uploadDir, fileName);

    const buffer = Buffer.from(await thumbnail.arrayBuffer());

    await writeFile(filePath, buffer);

    const thumbnailPath = `/uploads/contest/${fileName}`;

    // Simpan data ke database
    const contest = await prisma.contest.create({
      data: {
        title: title.trim(),
        deadline: deadlineDate,
        link: validLink.toString(),
        thumbnail: thumbnailPath,
        isDisplayed: false,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Contest berhasil ditambahkan.",
        data: contest,
      },
      { status: 201 }
    );
  } catch (error) {
    // Hapus file jika proses penyimpanan gagal
    if (filePath) {
      await unlink(filePath).catch(() => {});
    }

    console.error("POST /api/contest:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal menambahkan contest.",
      },
      { status: 500 }
    );
  }
}
