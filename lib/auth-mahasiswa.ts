import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentSessionUser, getMahasiswaUser } from "@/lib/auth-session";

/**
 * Pengganti `auth-stub`: NIM diambil dari sesi login mahasiswa.
 * Untuk development tanpa login, isi DEV_NIM di .env.local (otomatis mati di production).
 */
export async function getCurrentNim(): Promise<string | null> {
  const user = await getMahasiswaUser();
  if (user?.nim) return user.nim;
  return process.env.NODE_ENV !== "production" && process.env.DEV_NIM ? process.env.DEV_NIM : null;
}

/** Untuk halaman server: belum login -> /login, admin -> halaman admin. */
export async function requireMahasiswaNim(): Promise<string> {
  const nim = await getCurrentNim();
  if (nim) return nim;
  const user = await getCurrentSessionUser();
  return redirect(user ? user.dashboardHref : "/login");
}

/** Untuk route handler: kembalikan NIM, atau response 401/403 yang harus langsung di-return. */
export async function nimAtauTolak(): Promise<string | NextResponse> {
  const nim = await getCurrentNim();
  if (nim) return nim;
  const user = await getCurrentSessionUser();
  const pesan = user ? "Fitur ini hanya untuk mahasiswa." : "Silakan login terlebih dahulu.";
  return NextResponse.json({ success: false, error: pesan, message: pesan }, { status: user ? 403 : 401 });
}
