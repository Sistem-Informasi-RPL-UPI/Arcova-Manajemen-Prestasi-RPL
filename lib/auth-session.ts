import { cookies } from "next/headers";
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

/**
 * Mengambil data user yang sedang login dari cookie `mahasiswa_session`
 * atau `app_session` (SSO). Mengembalikan null jika belum login atau token tidak valid.
 */
export async function getCurrentSessionUser(): Promise<ActiveSessionUser | null> {
  const cookieStore = await cookies();

  const mahasiswaToken = cookieStore.get(MAHASISWA_SESSION_COOKIE)?.value;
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

  const ssoToken = cookieStore.get(SSO_SESSION_COOKIE)?.value;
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
