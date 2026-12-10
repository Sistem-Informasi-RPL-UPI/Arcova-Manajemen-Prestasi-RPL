import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import Footer from "@/component/Footer";
import TopNavAdmin from "@/component/TopNavAdmin";
import SessionKeepAlive from "@/component/SessionKeepAlive";
import { AdminLayoutSkeleton } from "@/component/Skeletons";
import { getCurrentSessionUser } from "@/lib/auth-session";

async function AdminNavbar({
  user,
}: {
  user: NonNullable<Awaited<ReturnType<typeof getCurrentSessionUser>>>;
}) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 sm:px-8 lg:flex-nowrap lg:px-12">
        {/* Brand */}
        <Link
          href="/admin/manage/prestasi"
          className="flex h-16 shrink-0 items-center gap-3 lg:h-20"
        >
          <Image
            src="/LOGO RPL UPI.png"
            alt="Logo RPL UPI"
            width={45}
            height={45}
            className="h-10 w-10 shrink-0 object-contain"
            priority
          />
          <span className="text-sm font-bold tracking-tight text-[#183B75] sm:text-base">
            Rekayasa Perangkat Lunak
          </span>
        </Link>

        {/* Admin Navigation */}
        <div className="order-last flex h-12 w-full items-center overflow-x-auto border-t border-slate-100 lg:order-none lg:h-20 lg:w-auto lg:justify-center lg:border-t-0">
          <TopNavAdmin />
        </div>

        {/* User Info & Logout */}
        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold leading-tight text-slate-800">
              {user.name}
            </p>
            <p className="text-xs text-slate-500">{user.subtitle}</p>
          </div>
          <a
            href={user.logoutHref}
            className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:text-sm"
          >
            Keluar
          </a>
        </div>
      </div>
    </header>
  );
}

async function AdminAuthGuard({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "Admin") {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F2F7FF]">
      <SessionKeepAlive />
      <AdminNavbar user={user} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense fallback={<AdminLayoutSkeleton />}>
      <AdminAuthGuard>{children}</AdminAuthGuard>
    </Suspense>
  );
}
