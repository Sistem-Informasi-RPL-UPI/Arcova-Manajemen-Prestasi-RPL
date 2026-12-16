import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSessionUser } from "@/lib/auth-session";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  try {
    // Pastikan pengguna sudah login
    const user = await getCurrentSessionUser();

    if (!user || user.source !== "mahasiswa") {
      return NextResponse.json(
        { error: "Akses tidak diizinkan." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const email =
      typeof body.email === "string" ? body.email.trim() : "";

    const foto = body.foto;

    // Validasi email
    if (email.length > 255) {
      return NextResponse.json(
        { error: "Email maksimal 255 karakter." },
        { status: 400 }
      );
    }

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        { error: "Format email tidak valid." },
        { status: 400 }
      );
    }

    // Validasi foto profil
    if (foto !== null && typeof foto !== "string") {
      return NextResponse.json(
        { error: "Format foto tidak valid." },
        { status: 400 }
      );
    }

    if (typeof foto === "string" && foto !== "") {
      const match = foto.match(
        /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/
      );

      if (!match) {
        return NextResponse.json(
          { error: "Foto harus berupa JPG, PNG, atau WebP." },
          { status: 400 }
        );
      }

      const ukuranFoto = Buffer.from(match[2], "base64").length;

      if (ukuranFoto > 300 * 1024) {
        return NextResponse.json(
          { error: "Ukuran foto maksimal 300 KB." },
          { status: 400 }
        );
      }
    }

    // Update hanya data mahasiswa yang sedang login
    await prisma.mahasiswa.update({
      where: {
        nim: user.subtitle,
      },
      data: {
        email: email || null,
        profilePict: foto || null,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Profil berhasil diperbarui.",
    });
  } catch (error) {
    console.error("Update profile error:", error);

    return NextResponse.json(
      { error: "Terjadi kesalahan saat memperbarui profil." },
      { status: 500 }
    );
  }
}
