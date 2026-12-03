import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSessionUser } from "@/lib/auth-session";

// GET /api/mahasiswa/cek?nim=2210001,2210002
// Untuk langkah konfirmasi form: hanya mengembalikan NIM mana yang sudah terdaftar (tanpa data lain).
export async function GET(request: NextRequest) {
  if (!(await getCurrentSessionUser())) {
    return NextResponse.json({ success: false, error: "Silakan login terlebih dahulu.", message: "Silakan login terlebih dahulu." }, { status: 401 });
  }
  const daftar = (request.nextUrl.searchParams.get("nim") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (daftar.length === 0 || daftar.length > 20 || daftar.some((n) => !/^\d{7,10}$/.test(n))) {
    return NextResponse.json({ success: false, error: "Daftar NIM tidak valid.", message: "Daftar NIM tidak valid." }, { status: 400 });
  }
  try {
    const ada = await prisma.mahasiswaExtend.findMany({ where: { nim: { in: daftar } }, select: { nim: true } });
    const terdaftar = ada.map((a) => a.nim);
    return NextResponse.json({
      success: true,
      data: { terdaftar, belumTerdaftar: daftar.filter((n) => !terdaftar.includes(n)) },
    });
  } catch (error) {
    console.error("GET /api/mahasiswa/cek Error:", error);
    return NextResponse.json({ success: false, error: "Gagal memeriksa NIM.", message: "Gagal memeriksa NIM." }, { status: 500 });
  }
}
