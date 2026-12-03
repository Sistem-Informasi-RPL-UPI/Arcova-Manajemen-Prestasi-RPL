import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSessionUser } from "@/lib/auth-session";

const NIP_18 = /^\d{18}$/;

function gagal(pesan: string, status: number) {
  return NextResponse.json({ success: false, error: pesan, message: pesan }, { status });
}

// GET /api/dosen/cek?nip=198501012010011001,...
// Untuk form prestasi: saat mahasiswa mengetik NIP dosen, tampilkan nama dosennya.
// Hanya untuk pengguna yang sudah login; hanya mengembalikan NIP + nama.
export async function GET(request: NextRequest) {
  if (!(await getCurrentSessionUser())) return gagal("Silakan login terlebih dahulu.", 401);

  const daftar = [
    ...new Set(
      (request.nextUrl.searchParams.get("nip") ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ];
  if (daftar.length === 0 || daftar.length > 20 || daftar.some((n) => !NIP_18.test(n))) {
    return gagal("Daftar NIP tidak valid (18 digit angka, maksimal 20).", 400);
  }

  try {
    const ada = await prisma.dosen.findMany({
      where: { nip: { in: daftar } },
      select: { nip: true, full_name: true },
    });
    return NextResponse.json({
      success: true,
      data: { dosen: ada.map((d) => ({ nip: d.nip, nama: d.full_name })) },
    });
  } catch (error) {
    console.error("GET /api/dosen/cek Error:", error);
    return gagal("Gagal memeriksa NIP dosen.", 500);
  }
}
