import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuthSession } from "@/lib/auth-session";

// GET /api/dosen?nip=... — Cari satu dosen berdasarkan NIP (findByNip)
export async function GET(request: NextRequest) {
  const auth = await requireAuthSession();
  if (auth.errorResponse) return auth.errorResponse;

  const nip = request.nextUrl.searchParams.get("nip")?.trim() ?? "";
  if (!nip) {
    return NextResponse.json(
      { success: false, message: "Parameter nip wajib diisi." },
      { status: 400 }
    );
  }

  try {
    const dosen = await prisma.dosen.findUnique({
      where: { nip },
      select: {
        id: true,
        nip: true,
        full_name: true,
      },
    });

    if (!dosen) {
      return NextResponse.json(
        { success: false, message: "Dosen tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, data: dosen },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/dosen Error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil data dosen." },
      { status: 500 }
    );
  }
}
