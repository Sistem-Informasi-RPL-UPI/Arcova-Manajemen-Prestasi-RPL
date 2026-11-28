import Link from "next/link";
import Image from "next/image";
import TopNav from "./TopNav";
import TopNavAdmin from "./TopNavAdmin";

interface HeaderProps {
  variant?: "user" | "admin";
}

export default function Header({ variant = "user" }: HeaderProps) {
  const isAdmin = variant === "admin";

  return (
    <header className="w-full">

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
            <TopNav />
          </div>

        {/* Navigation */}
        <div className="absolute left-1/2 flex h-full -translate-x-1/2 items-center">
          {isAdmin ? <TopNavAdmin /> : <TopNav />}
        </div>
      </div>

      {/* Profile Header */}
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

          {/* Point Card Component */}

        </div>
      </section>

    </header>
  );
}
