import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  BlobUploadError,
  deleteBlobFileById,
  uploadFileToBlob,
} from "@/lib/blob-upload";

// GET /api/files — Mengambil seluruh daftar file dari tabel Files
export async function GET() {
  try {
    const files = await prisma.files.findMany();
    return NextResponse.json(
      {
        success: true,
        message: "Data file berhasil diambil.",
        data: files,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/files Error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil data file." },
      { status: 500 }
    );
  }
}

// POST /api/files — Upload gambar/PDF ke Vercel Blob & simpan ke tabel Files
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Field 'file' wajib disertakan." },
        { status: 400 }
      );
    }

    const uploaded = await uploadFileToBlob(file, { folder: "files" });

    return NextResponse.json(
      {
        success: true,
        message: "File berhasil diupload ke Vercel Blob dan disimpan ke database.",
        data: uploaded.fileRecord,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof BlobUploadError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }

    console.error("POST /api/files Error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengupload file." },
      { status: 500 }
    );
  }
}

// DELETE /api/files?id=... — Hapus file dari database & Vercel Blob
export async function DELETE(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get("id")?.trim();
    if (!id) {
      return NextResponse.json(
        { success: false, message: "Parameter id wajib diisi." },
        { status: 400 }
      );
    }

    const deleted = await deleteBlobFileById(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "File tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, message: "File berhasil dihapus." },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE /api/files Error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal menghapus file." },
      { status: 500 }
    );
  }
}
