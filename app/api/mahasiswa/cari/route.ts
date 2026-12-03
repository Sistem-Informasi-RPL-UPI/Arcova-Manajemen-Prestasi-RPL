import { NextRequest, NextResponse } from "next/server";
import { cariMahasiswa } from "@/lib/services/pencarianService";
import { kataKunci } from "@/lib/pengguna/validasi";

// GET /api/mahasiswa/cari?q=budi&page=1   (publik)
// Hanya mengembalikan nama, angkatan, poin, dan id profil; NIM tidak ikut.
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q");
  const page = Number(request.nextUrl.searchParams.get("page") ?? "1");

  const kata = kataKunci(q);
  if (kata.join(" ").length < 2) {
    return NextResponse.json(
      { success: false, error: "Kata kunci minimal 2 karakter.", message: "Kata kunci minimal 2 karakter." },
      { status: 400 },
    );
  }

  try {
    return NextResponse.json({ success: true, data: await cariMahasiswa(q, page) });
  } catch (error) {
    console.error("GET /api/mahasiswa/cari Error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal mencari mahasiswa.", message: "Gagal mencari mahasiswa." },
      { status: 500 },
    );
  }
}
