import { NextResponse, type NextRequest } from "next/server";
import { BERANDA_ADMIN } from "@/lib/admin-guard";
import {
  decryptRefreshToken,
  encryptRefreshToken,
  getRefreshCookieOptions,
  getSessionCookieOptions,
  getSessionSecretKey,
  refreshWithSsoSingleFlight,
  signLocalSession,
  SSO_REFRESH_COOKIE,
  SSO_SESSION_COOKIE,
} from "@/lib/sso";

type Hasil =
  | { ok: true; session: string; refreshTerenkripsi: string }
  | { ok: false; status: number; message: string; hapusCookie: boolean };

/** Menukar refresh token dengan sesi baru. Hanya role Admin yang boleh punya sesi. */
async function perbarui(request: NextRequest): Promise<Hasil> {
  try {
    getSessionSecretKey();
  } catch {
    return { ok: false, status: 500, message: "Konfigurasi SESSION_SECRET pada server belum diatur.", hapusCookie: false };
  }

  const terenkripsi = request.cookies.get(SSO_REFRESH_COOKIE)?.value;
  if (!terenkripsi) {
    return { ok: false, status: 401, message: "Sesi tidak dapat diperbarui.", hapusCookie: false };
  }

  const refreshToken = await decryptRefreshToken(terenkripsi);
  if (!refreshToken) {
    return { ok: false, status: 401, message: "Refresh token tidak valid.", hapusCookie: true };
  }

  const result = await refreshWithSsoSingleFlight(refreshToken);
  if (!result.ok) {
    if (result.reason === "revoked") {
      return { ok: false, status: 401, message: "Refresh token tidak berlaku.", hapusCookie: true };
    }
    return { ok: false, status: 502, message: "Layanan SSO sedang tidak tersedia.", hapusCookie: false };
  }

  const { payload, refreshToken: refreshBaru } = result;
  if (payload.role !== "Admin") {
    return { ok: false, status: 401, message: "Akun ini tidak punya akses.", hapusCookie: true };
  }

  try {
    const expTime = payload.exp ?? Math.floor(Date.now() / 1000) + 900;
    const session = await signLocalSession(
      { sub: payload.sub, name: payload.name, email: payload.email, role: payload.role },
      expTime,
    );
    return { ok: true, session, refreshTerenkripsi: await encryptRefreshToken(refreshBaru) };
  } catch (err) {
    console.error("Kesalahan saat memperbarui sesi:", err);
    return { ok: false, status: 500, message: "Gagal memperbarui sesi.", hapusCookie: false };
  }
}

function pasangCookie(res: NextResponse, h: Extract<Hasil, { ok: true }>) {
  res.cookies.set(SSO_SESSION_COOKIE, h.session, getSessionCookieOptions());
  res.cookies.set(SSO_REFRESH_COOKIE, h.refreshTerenkripsi, getRefreshCookieOptions());
}

function hapusCookie(res: NextResponse) {
  res.cookies.delete(SSO_SESSION_COOKIE);
  res.cookies.delete(SSO_REFRESH_COOKIE);
}

/** Hanya path internal; cegah open redirect (//evil.com, /\evil.com). */
function amankanNext(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return BERANDA_ADMIN;
  return next;
}

// POST /auth/refresh : dipanggil SessionKeeper di halaman admin (fetch).
export async function POST(request: NextRequest) {
  const h = await perbarui(request);
  if (!h.ok) {
    const res = NextResponse.json({ message: h.message }, { status: h.status });
    if (h.hapusCookie) hapusCookie(res);
    return res;
  }
  const res = NextResponse.json({ message: "Sesi diperbarui" });
  pasangCookie(res, h);
  return res;
}

// GET /auth/refresh?next=/admin/... : dipakai saat sesi sudah habis di tengah navigasi.
// Berhasil -> kembali ke `next`; gagal -> /login.
export async function GET(request: NextRequest) {
  const h = await perbarui(request);
  if (!h.ok) {
    const res = NextResponse.redirect(new URL("/login", request.url));
    if (h.hapusCookie) hapusCookie(res);
    return res;
  }
  const res = NextResponse.redirect(new URL(amankanNext(request.nextUrl.searchParams.get("next")), request.url));
  pasangCookie(res, h);
  return res;
}
