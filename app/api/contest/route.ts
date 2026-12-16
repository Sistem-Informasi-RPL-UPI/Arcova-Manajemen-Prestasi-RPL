
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-session";
import {
  BlobUploadError,
  deleteBlobFileByUrl,
  uploadFileToBlob,
} from "@/lib/blob-upload";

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

    // Upload thumbnail ke Vercel Blob & catat di tabel `files`
    const uploaded = await uploadFileToBlob(thumbnail, {
      folder: "contest",
      allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    });
    filePath = uploaded.url;

    // Simpan data ke database
    const contest = await prisma.contest.create({
      data: {
        title: title.trim(),
        deadline: deadlineDate,
        link: validLink.toString(),
        thumbnail: uploaded.url,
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
    // Hapus blob jika proses penyimpanan gagal
    if (filePath) {
      await deleteBlobFileByUrl(filePath);
    }

    if (error instanceof BlobUploadError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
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
