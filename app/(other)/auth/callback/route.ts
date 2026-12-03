import { NextResponse, type NextRequest } from "next/server";
import { BERANDA_ADMIN } from "@/lib/admin-guard";
import { MAHASISWA_SESSION_COOKIE } from "@/lib/mahasiswa-auth";
import {
  encryptRefreshToken,
  getRefreshCookieOptions,
  getSessionCookieOptions,
  getSessionSecretKey,
  getSsoConfig,
  isValidHttpUrl,
  signLocalSession,
  SSO_REFRESH_COOKIE,
  SSO_SESSION_COOKIE,
  SSO_TX_COOKIE,
  verifySsoAccessToken,
} from "@/lib/sso";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;

  let tx: { state?: string; verifier?: string } = {};
  try {
    tx = JSON.parse(request.cookies.get(SSO_TX_COOKIE)?.value ?? "{}");
  } catch {
    return NextResponse.json({ message: "Data sesi login (sso_tx) rusak." }, { status: 400 });
  }

  // 1. Cegah CSRF
  if (!tx.state) {

    return NextResponse.json(
      {
        message: "Cookie sesi login (sso_tx) tidak ditemukan. Pastikan host saat membuka /sso/login sama dengan SSO_REDIRECT_URI.",
      },
      { status: 400 },
    );
  }
  if (tx.state !== params.get("state")) {

    return NextResponse.json({ message: "State tidak cocok." }, { status: 400 });
  }

  // 2. Error handling jika role tidak sesuai atau login dibatalkan di SSO
  const ssoCallbackError = params.get("error");
  if (ssoCallbackError) {
    const res = NextResponse.redirect(new URL("/login?error=sso-ditolak", request.url));
    res.cookies.delete(SSO_TX_COOKIE);
    return res;
  }

  const { ssoUrl, clientId, clientSecret, redirectUri } = getSsoConfig();

  try {
    getSessionSecretKey();
  } catch {
    return NextResponse.json({ message: "Konfigurasi SESSION_SECRET pada server belum diatur." }, { status: 500 });
  }

  if (!ssoUrl || !isValidHttpUrl(ssoUrl) || !clientId || !clientSecret || !redirectUri) {
    return NextResponse.json(
      {
        message: "Konfigurasi environment SSO pada server belum lengkap atau tidak valid.",
      },
      { status: 500 },
    );
  }

  const code = params.get("code")?.trim();
  if (!code) {
    return NextResponse.json({ message: "Parameter code tidak ditemukan pada callback SSO." }, { status: 400 });
  }

  try {
    // 3. Menukar kode sekali pakai dengan access_token dan refresh_token ke server SSO
    const res = await fetch(new URL("/api/sso/token", ssoUrl), {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri,
        code_verifier: tx.verifier ?? "",
      }),
    });

    if (!res.ok) {
      let ssoError: string | undefined;
      let ssoDescription: string | undefined;
      try {
        const errBody = (await res.json()) as {
          error?: string;
          error_description?: string;
        };
        ssoError = errBody.error;
        ssoDescription = errBody.error_description;
      } catch {
        ssoError = undefined;
      }

      console.error("Penukaran token SSO gagal:", {
        status: res.status,
        redirected: res.redirected,
        finalUrl: res.url,
        ssoError,
        ssoDescription,
      });

      return NextResponse.json(
        {
          message: "Login SSO gagal saat menukar token.",
          ssoStatus: res.status,
          ssoError: ssoError ?? null,
          ssoDescription: ssoDescription ?? null,
        },
        { status: 401 },
      );
    }

    const tokens = (await res.json()) as {
      access_token: string;
      refresh_token?: string;
    };

    // 4. Memverifikasi tanda tangan RS256, penerbit (iss), tujuan (aud), dan masa berlaku JWT
    const payload = await verifySsoAccessToken(tokens.access_token, ssoUrl, clientId);

    // Hanya admin yang boleh login lewat SSO (dosen dan akun lain tidak punya akses).
    if (payload.role !== "Admin") {
      const res = NextResponse.redirect(new URL("/login?error=bukan-admin", request.url));
      res.cookies.delete(SSO_TX_COOKIE);
      return res;
    }

    // 7. Buat JWT sesi lokal (berlaku 15 menit sesuai masa aktif access_token)
    const expTime = payload.exp ?? Math.floor(Date.now() / 1000) + 900;
    const session = await signLocalSession(
      {
        sub: payload.sub,
        name: payload.name,
        email: payload.email,
        role: payload.role,
      },
      expTime,
    );

    // 8. Admin diarahkan ke area admin
    const response = NextResponse.redirect(new URL(BERANDA_ADMIN, request.url));

    response.cookies.set(SSO_SESSION_COOKIE, session, getSessionCookieOptions());

    if (tokens.refresh_token) {
      const encryptedRefresh = await encryptRefreshToken(tokens.refresh_token);
      response.cookies.set(SSO_REFRESH_COOKIE, encryptedRefresh, getRefreshCookieOptions());
    }

    response.cookies.delete(SSO_TX_COOKIE);
    // Satu browser, satu jenis sesi: hapus sesi mahasiswa bila ada.
    response.cookies.delete(MAHASISWA_SESSION_COOKIE);

    return response;
  } catch (error) {
    console.error("Kesalahan pada saat callback SSO:", error);
    return NextResponse.json({ message: "Terjadi kesalahan saat memverifikasi sesi SSO." }, { status: 500 });
  }
}
