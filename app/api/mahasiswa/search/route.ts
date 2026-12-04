import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/mahasiswa/search?q=... — Cari nama mahasiswa (maksimal 3 hasil)
// Jika `q` kosong, kembalikan maksimal 3 rekomendasi mahasiswa untuk dropdown awal.
export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";

    const rows = await prisma.mahasiswaExtend.findMany({
      where: q
        ? {
            mahasiswa: {
              full_name: {
                contains: q,
              },
            },
          }
        : undefined,
      take: 3,
      select: {
        id: true,
        nim: true,
        mahasiswa: {
          select: {
            full_name: true,
            angkatan: true,
          },
        },
      },
      orderBy: q
        ? { mahasiswa: { full_name: "asc" } }
        : { poins: "desc" },
    });

    const data = rows.map((row) => ({
      profileId: row.id,
      nim: row.nim,
      fullName: row.mahasiswa.full_name,
      angkatan: row.mahasiswa.angkatan,
    }));

    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    console.error("GET /api/mahasiswa/search Error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mencari data mahasiswa.", data: [] },
      { status: 500 }
    );
  }
}
