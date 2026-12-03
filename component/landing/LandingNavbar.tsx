import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { getCurrentSessionUser } from "@/lib/auth-session";

async function LandingAuthAction() {
  const user = await getCurrentSessionUser();

  if (!user) {
    return (
      <Link
        href="/login"
        className="rounded-lg bg-[#1006C9] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0d05a3]"
      >
        Masuk / Login
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2.5">
      <div className="hidden text-right sm:block">
        <p className="text-xs font-semibold text-slate-800">{user.name}</p>
        <p className="text-[11px] text-slate-500">{user.subtitle}</p>
      </div>
      <Link
        href={user.dashboardHref}
        className="rounded-lg bg-[#1006C9] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0d05a3]"
      >
        Dashboard
      </Link>
      <a
        href={user.logoutHref}
        className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
      >
        Keluar
      </a>
    </div>
  );
}

/**
 * Navbar publik (landing). Berbeda dari Header aplikasi karena punya
 * pencarian mahasiswa dan tombol Masuk.
 * - Pencarian memakai form GET ke /cari?q=... (halaman hasil: tugas Pencarian).
 * - Tombol Masuk mengarah ke /login (diarahkan ke SSO oleh tugas Auth).
 */
export default function LandingNavbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-8 md:flex-nowrap lg:px-12">
        <Link href="/" className="flex items-center gap-3">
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

        <form
          action="/cari"
          method="get"
          role="search"
          className="order-last flex w-full items-center rounded-full border border-slate-200 bg-white p-1 pl-4 shadow-sm md:order-none md:max-w-xl md:flex-1"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="mr-2 h-4 w-4 shrink-0 text-slate-400"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <label htmlFor="cari-mahasiswa" className="sr-only">
            Cari mahasiswa berdasarkan nama
          </label>
          <input
            id="cari-mahasiswa"
            name="q"
            type="search"
            required
            placeholder="Cari data mahasiswa..."
            className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-slate-900 transition-colors hover:bg-amber-300"
          >
            Cari Mahasiswa
          </button>
        </form>

        <Suspense
          fallback={
            <Link
              href="/login"
              className="rounded-lg bg-[#1006C9] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0d05a3]"
            >
              Masuk / Login
            </Link>
          }
        >
          <LandingAuthAction />
        </Suspense>
      </div>
    </header>
  );
}
