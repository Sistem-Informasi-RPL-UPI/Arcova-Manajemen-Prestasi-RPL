import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import {
  MAHASISWA_SESSION_COOKIE,
  verifyMahasiswaSession,
} from "@/lib/mahasiswa-auth";
import { SSO_SESSION_COOKIE, verifyLocalSession } from "@/lib/sso";

export interface ActiveSessionUser {
  source: "mahasiswa" | "sso";
  id: string;
  name: string;
  subtitle: string;
  role: string;
  dashboardHref: string;
  logoutHref: string;
}


function getDevAdminUser(): ActiveSessionUser | null {
  if (process.env.NODE_ENV !== "production" && process.env.DEV_ADMIN === "true") {
    return {
      source: "sso",
      id: "dev-admin",
      name: "Admin (dev)",
      subtitle: "DEV_ADMIN",
      role: "Admin",
      dashboardHref: "/admin/manage/prestasi",
      logoutHref: "/",
    };
  }
  return null;
}

async function resolveSessionUser(
  getCookie: (name: string) => string | undefined
): Promise<ActiveSessionUser | null> {
  const mahasiswaToken = getCookie(MAHASISWA_SESSION_COOKIE);
  if (mahasiswaToken) {
    try {
      const payload = await verifyMahasiswaSession(mahasiswaToken);
      if (payload) {
        return {
          source: "mahasiswa",
          id: payload.sub,
          name: payload.full_name,
          subtitle: payload.nim,
          role: payload.role,
          dashboardHref: "/dashboard",
          logoutHref: "/api/auth/logout",
        };
      }
    } catch {
      // Abaikan jika token tidak valid atau SESSION_SECRET belum diset
    }
  }

  const ssoToken = getCookie(SSO_SESSION_COOKIE);
  if (ssoToken) {
    try {
      const payload = await verifyLocalSession(ssoToken);
      if (payload) {
        const isAdmin = payload.role === "Admin";
        return {
          source: "sso",
          id: payload.sub,
          name: payload.name,
          subtitle: payload.email,
          role: payload.role,
          dashboardHref: isAdmin ? "/admin/manage/prestasi" : "/dashboard",
          logoutHref: "/sso/logout",
        };
      }
    } catch {
      // Abaikan jika token tidak valid atau SESSION_SECRET belum diset
    }
  }

  return null;
}

/**
 * Mengambil data user yang sedang login dari cookie `mahasiswa_session`
 * atau `app_session` (SSO). Mengembalikan null jika belum login atau token tidak valid.
 */
export async function getCurrentSessionUser(): Promise<ActiveSessionUser | null> {
  const devAdmin = getDevAdminUser();
  if (devAdmin) return devAdmin;
  const cookieStore = await cookies();
  return resolveSessionUser((name) => cookieStore.get(name)?.value);
}

/**
 * Versi untuk `proxy.ts` yang membaca cookie langsung dari `NextRequest`.
 */
export async function getSessionFromRequest(
  request: NextRequest
): Promise<ActiveSessionUser | null> {
  const devAdmin = getDevAdminUser();
  if (devAdmin) return devAdmin;
  return resolveSessionUser((name) => request.cookies.get(name)?.value);
}

export async function requireAuthSession(): Promise<
  | { user: ActiveSessionUser; errorResponse?: never }
  | { user?: never; errorResponse: NextResponse }
> {
  const user = await getCurrentSessionUser();
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Silakan login terlebih dahulu.",
          error: "Unauthorized",
        },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export async function requireAdminSession(): Promise<
  | { user: ActiveSessionUser; errorResponse?: never }
  | { user?: never; errorResponse: NextResponse }
> {
  const auth = await requireAuthSession();
  if (auth.errorResponse) return auth;

  if (auth.user.role !== "Admin") {
    return {
      errorResponse: NextResponse.json(
        {
          success: false,
          message: "Forbidden. Hanya admin yang dapat mengakses resource ini.",
          error: "Forbidden",
        },
        { status: 403 }
      ),
    };
  }

  return auth;
}

/**
 * Sesi admin (login lewat SSO, cookie `app_session`).
 * Hanya role "Admin" yang dianggap login: dosen dan akun SSO lain tidak punya akses ke aplikasi ini.
 */
export async function getSsoUser(): Promise<ActiveSessionUser | null> {
  const token = (await cookies()).get(SSO_SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const payload = await verifyLocalSession(token);
    if (!payload || payload.role !== "Admin") return null;
    return {
      source: "sso",
      id: payload.sub,
      name: payload.name,
      subtitle: payload.email,
      role: payload.role,
      dashboardHref: "/admin/manage/prestasi",
      logoutHref: "/sso/logout",
    };
  } catch {
    return null;
  }
}