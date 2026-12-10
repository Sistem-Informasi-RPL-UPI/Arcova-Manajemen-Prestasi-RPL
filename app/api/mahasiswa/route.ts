import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuthSession } from "@/lib/auth-session";

// GET /api/mahasiswa?nim=... — Cari satu mahasiswa berdasarkan NIM (findByNim)
export async function GET(request: NextRequest) {
  const auth = await requireAuthSession();
  if (auth.errorResponse) return auth.errorResponse;

  const nim = request.nextUrl.searchParams.get("nim")?.trim() ?? "";
  if (!nim) {
    return NextResponse.json(
      { success: false, message: "Parameter nim wajib diisi." },
      { status: 400 }
    );
  }

  try {
    const mahasiswa = await prisma.mahasiswa.findUnique({
      where: { nim },
      select: {
        id: true,
        nim: true,
        full_name: true,
        angkatan: true,
      },
    });

    if (!mahasiswa) {
      return NextResponse.json(
        { success: false, message: "Mahasiswa tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, data: mahasiswa },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/mahasiswa Error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil data mahasiswa." },
      { status: 500 }
    );
  }
}
