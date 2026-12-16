"use client";

import Link from "next/link";
import { AlertTriangle, ArrowLeft, Home, RotateCcw } from "lucide-react";

interface ErrorStateProps {
  statusCode?: number | string;
  title: string;
  description: string;
  onRetry?: () => void;
}

export default function ErrorState({
  statusCode = 500,
  title,
  description,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F2F7FF] px-5 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-[#2032B5]">
          <AlertTriangle className="h-7 w-7" />
        </div>

        <p className="mt-5 text-xs font-bold uppercase tracking-widest text-[#2032B5]">
          Error {statusCode}
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          {description}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#2032B5] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#182696]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Coba Lagi</span>
            </button>
          )}

          <Link
            href="/"
            className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors ${
              onRetry
                ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                : "bg-[#2032B5] text-white hover:bg-[#182696]"
            }`}
          >
            <Home className="h-4 w-4" />
            <span>Kembali ke Beranda</span>
          </Link>

          <button
            type="button"
            onClick={() => window.history.back()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Halaman Sebelumnya</span>
          </button>
        </div>
      </div>
    </div>
  );
}
