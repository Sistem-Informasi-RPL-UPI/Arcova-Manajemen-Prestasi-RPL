import Link from "next/link";
import Image from "next/image";
import TopNav from "./TopNav";
import PointCard from "./PointCard";

interface HeaderProps {
  variant: "admin" | "user";
}

export default function Header({ variant }: HeaderProps) {
  return (
    <header className="w-full">
      {/* Top Navigation */}
      <div className="sticky top-0 z-50 border-b border-slate-200 bg-white">
        <div className="relative mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/LOGO RPL UPI.png"
              alt="Logo RPL UPI"
              width={35}
              height={35}
              className="h-8 w-8 shrink-0 object-contain"
              priority
            />

            <span className="text-sm font-bold tracking-tight text-[#183B75]">
              Rekayasa Perangkat Lunak
            </span>
          </Link>

          <div className="absolute left-1/2 h-full -translate-x-1/2">
            <TopNav variant={variant} />
          </div>
        </div>
      </div>

      {/* Profile Header khusus user */}
      {variant === "user" && (
        <section className="bg-[#F2F3FF] px-5 pt-5 sm:px-8 lg:px-12">
          <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-5 rounded-xl bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Halo, Najwa Zahra!
              </h1>

              <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-800">
                🎓 Angkatan 2024
              </span>

              <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-800">
                NIM: 2409812
              </span>
            </div>

            <PointCard />
          </div>
        </section>
      )}
    </header>
  );
}