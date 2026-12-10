import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import TopNav from "./TopNav";
import TopNavAdmin from "./TopNavAdmin";
import { NavbarUserSkeleton } from "./Skeletons";
import { getCurrentSessionUser } from "@/lib/auth-session";

interface HeaderProps {
  variant?: "admin" | "user";
}

async function HeaderUserAction() {
  const user = await getCurrentSessionUser();

  if (!user) {
    return (
      <Link
        href="/login"
        className="rounded-lg bg-[#2032B5] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#182696]"
      >
        Masuk
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3">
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
  );
}

export default function Header({ variant = "user" }: HeaderProps) {
  const isAdmin = variant == "admin";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white">
      <div className="relative mx-auto flex h-20 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">

        {/* Brand */}
        <Link
          href={isAdmin ? "/admin/manage/prestasi" : "/"}
          className="flex items-center gap-3"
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

        {/* Navigation */}
        <div className="absolute left-1/2 flex h-full -translate-x-1/2 items-center">
          {isAdmin ? <TopNavAdmin /> : <TopNav />}
        </div>

        {/* User / Auth Actions */}
        <div className="flex items-center">
          <Suspense fallback={<NavbarUserSkeleton />}>
            <HeaderUserAction />
          </Suspense>
        </div>

      </div>
    </header>
  );
}