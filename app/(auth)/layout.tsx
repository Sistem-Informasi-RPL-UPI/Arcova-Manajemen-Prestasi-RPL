import Link from "next/link";

// Halaman autentikasi (login): tanpa navbar dan footer, hanya kartu di tengah layar.
export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F2F3FF] px-4 py-10">
      <div className="w-full max-w-[460px]">
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-[#1006C9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <span aria-hidden="true">&larr;</span> Kembali ke beranda
        </Link>
        {children}
      </div>
    </div>
  );
}
