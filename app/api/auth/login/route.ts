import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionCookieOptions, SSO_REFRESH_COOKIE, SSO_SESSION_COOKIE } from "@/lib/sso";
import {
  MAHASISWA_SESSION_COOKIE,
  MAHASISWA_SESSION_MAX_AGE,
  signMahasiswaSession,
  verifyMahasiswaPassword,
} from "@/lib/mahasiswa-auth";

export async function POST(request: NextRequest) {
  let body: { nim?: unknown; password?: unknown };
  try {
    body = (await request.json()) as { nim?: unknown; password?: unknown };
  } catch {
    return NextResponse.json(
      { message: "Format body request harus berupa JSON yang valid." },
      { status: 400 }
    );
  }

  const nim = typeof body.nim === "string" ? body.nim.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!nim || !password) {
    return NextResponse.json(
      { message: "NIM dan kata sandi wajib diisi." },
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
        password: true,
      },
    });

    if (
      !mahasiswa ||
      !verifyMahasiswaPassword(password, mahasiswa.password)
    ) {
      return NextResponse.json(
        { message: "NIM atau kata sandi salah." },
        { status: 401 }
      );
    }

    const token = await signMahasiswaSession({
      sub: mahasiswa.id,
      nim: mahasiswa.nim,
      full_name: mahasiswa.full_name,
      angkatan: mahasiswa.angkatan,
      role: "Mahasiswa",
    });

    const response = NextResponse.json(
      {
        message: "Login berhasil.",
        user: {
          id: mahasiswa.id,
          nim: mahasiswa.nim,
          full_name: mahasiswa.full_name,
          angkatan: mahasiswa.angkatan,
          role: "Mahasiswa",
        },
      },
      { status: 200 }
    );

    response.cookies.set(
      MAHASISWA_SESSION_COOKIE,
      token,
      getSessionCookieOptions(MAHASISWA_SESSION_MAX_AGE)
    );

    // Satu browser, satu jenis sesi: hapus sesi admin (SSO) bila ada.
    response.cookies.delete(SSO_SESSION_COOKIE);
    response.cookies.delete(SSO_REFRESH_COOKIE);

    return response;
  } catch (error) {
    console.error("Kesalahan pada POST /api/auth/login:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan pada server saat memproses login." },
      { status: 500 }
    );
  }
}
