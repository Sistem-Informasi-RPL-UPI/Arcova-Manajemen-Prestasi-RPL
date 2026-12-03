import { NextResponse } from "next/server";
import { PenggunaError } from "@/lib/services/penggunaService";
import type { Errors } from "@/lib/pengguna/validasi";

export function ok<T>(data: T, status = 200, message?: string) {
  return NextResponse.json({ success: true, data, ...(message ? { message } : {}) }, { status });
}

export function gagal(pesan: string, status: number, errors?: Errors) {
  return NextResponse.json({ success: false, error: pesan, message: pesan, ...(errors ? { errors } : {}) }, { status });
}

/** Body JSON; null jika bukan JSON valid. */
export async function bacaJson(request: Request): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

/** Ubah error service jadi respons; error tak dikenal -> 500 (detail hanya di log server). */
export function tanganiError(e: unknown, label: string) {
  if (e instanceof PenggunaError) {
    return gagal(e.message, e.status, e.field ? { [e.field]: e.message } : undefined);
  }
  console.error(`${label} Error:`, e);
  return gagal("Terjadi kesalahan pada server.", 500);
}

export function intParam(v: string | null, awal: number): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : awal;
}
