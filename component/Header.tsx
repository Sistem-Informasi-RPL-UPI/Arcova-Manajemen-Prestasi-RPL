
import Link from "next/link";
import Image from "next/image";
import TopNav from "./TopNav";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white">
      <div className="relative mx-auto flex h-20 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">

        {/* Brand */}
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

        {/* Navigation */}
        <div className="ml-auto md:absolute md:left-1/2 md:ml-0 md:-translate-x-1/2">
          <TopNav />
        </div>

      </div>
    </header>
  );
}
