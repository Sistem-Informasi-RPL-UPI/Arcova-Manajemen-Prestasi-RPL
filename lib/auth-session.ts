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
  /** NIM, hanya untuk source "mahasiswa". */
  nim?: string;
  dashboardHref: string;
  logoutHref: string;
}

/** Sesi mahasiswa (login NIM + kata sandi, cookie `mahasiswa_session`). */
export async function getMahasiswaUser(): Promise<ActiveSessionUser | null> {
  const token = (await cookies()).get(MAHASISWA_SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const payload = await verifyMahasiswaSession(token);
    if (!payload) return null;
    return {
      source: "mahasiswa",
      id: payload.sub,
      name: payload.full_name,
      subtitle: payload.nim,
      role: payload.role,
      nim: payload.nim,
      dashboardHref: "/dashboard",
      logoutHref: "/api/auth/logout",
    };
  } catch {
    // Token rusak atau SESSION_SECRET belum diset.
    return null;
  }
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

/**
 * User yang sedang login (mahasiswa atau admin), atau null jika belum login
 * / token tidak valid / sudah kedaluwarsa.
 */
export async function getCurrentSessionUser(): Promise<ActiveSessionUser | null> {
  return (await getMahasiswaUser()) ?? (await getSsoUser());
}
