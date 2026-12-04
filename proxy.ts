import { NextResponse, type NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/auth-session";

function jsonError(message: string, status: number) {
  return NextResponse.json(
    { success: false, message, error: message },
    { status }
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const user = await getSessionFromRequest(request);

  // 1. Proteksi API Admin (/api/admin/** dan /api/contest/**)
  if (
    pathname.startsWith("/api/admin") ||
    pathname.startsWith("/api/contest")
  ) {
    if (!user) {
      return jsonError("Unauthorized. Silakan login terlebih dahulu.", 401);
    }
    if (user.role !== "Admin") {
      return jsonError(
        "Forbidden. Hanya admin yang dapat mengakses resource ini.",
        403
      );
    }
    return NextResponse.next();
  }

  // 2. Proteksi API User (/api/dashboard, /api/achievements, /api/categories)
  if (
    pathname.startsWith("/api/dashboard") ||
    pathname.startsWith("/api/achievements") ||
    pathname.startsWith("/api/categories")
  ) {
    if (!user) {
      return jsonError("Unauthorized. Silakan login terlebih dahulu.", 401);
    }
    return NextResponse.next();
  }

  // 3. Proteksi halaman Admin (/admin/**)
  if (pathname.startsWith("/admin")) {
    if (!user) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (user.role !== "Admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  // 4. Proteksi halaman User (/dashboard, /manage, /form)
  if (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/manage") ||
    pathname.startsWith("/form")
  ) {
    if (!user) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/manage/:path*",
    "/form/:path*",
    "/api/admin/:path*",
    "/api/dashboard/:path*",
    "/api/achievements/:path*",
    "/api/categories/:path*",
    "/api/contest/:path*",
  ],
};
