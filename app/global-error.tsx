"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="id">
      <body className="flex min-h-screen items-center justify-center bg-[#F2F7FF] px-5 py-12 font-sans text-slate-900">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
          <p className="text-xs font-bold uppercase tracking-widest text-[#2032B5]">
            Error 500
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Terjadi Kesalahan Sistem
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            Maaf, aplikasi mengalami gangguan tak terduga. Silakan muat ulang
            halaman atau kembali ke beranda.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="cursor-pointer rounded-lg bg-[#2032B5] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#182696]"
            >
              Muat Ulang
            </button>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Kembali ke Beranda
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
