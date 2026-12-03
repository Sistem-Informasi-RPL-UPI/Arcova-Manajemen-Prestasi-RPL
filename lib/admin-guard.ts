import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentSessionUser, getSsoUser, type ActiveSessionUser } from "@/lib/auth-session";
import { SSO_REFRESH_COOKIE } from "@/lib/sso";

export const BERANDA_ADMIN = "/admin/manage/prestasi";

/**
 * Hanya akun SSO dengan role "Admin" yang boleh mengakses area admin.
 *
 * Untuk development tanpa SSO: set DEV_ADMIN=true di .env.local.
 * Pintasan ini otomatis mati saat NODE_ENV=production.
 */
export async function getAdminUser(): Promise<ActiveSessionUser | null> {
  if (process.env.NODE_ENV !== "production" && process.env.DEV_ADMIN === "true") {
    return {
      source: "sso",
      id: "dev-admin",
      name: "Admin (dev)",
      subtitle: "DEV_ADMIN",
      role: "Admin",
      dashboardHref: BERANDA_ADMIN,
      logoutHref: "/",
    };
  }
  return getSsoUser();
}

/** Untuk route handler: null = boleh lanjut, selain itu kembalikan response-nya. */
export async function adminApiGuard(): Promise<NextResponse | null> {
  if (await getAdminUser()) return null;
  const login = await getCurrentSessionUser();
  const pesan = login ? "Hanya admin yang boleh mengakses ini." : "Silakan login terlebih dahulu.";
  return NextResponse.json({ success: false, error: pesan, message: pesan }, { status: login ? 403 : 401 });
}

/**
 * Untuk halaman server:
 * - admin                         -> lanjut
 * - mahasiswa yang sedang login   -> dashboard-nya
 * - sesi admin habis tapi masih punya refresh token -> perbarui sesi lalu kembali
 * - selain itu                    -> /login
 */
export async function requireAdminPage(): Promise<ActiveSessionUser> {
  const admin = await getAdminUser();
  if (admin) return admin;

  const user = await getCurrentSessionUser();
  if (user) return redirect(user.dashboardHref);

  if ((await cookies()).get(SSO_REFRESH_COOKIE)?.value) {
    return redirect(`/auth/refresh?next=${encodeURIComponent(BERANDA_ADMIN)}`);
  }
  return redirect("/login");
}
