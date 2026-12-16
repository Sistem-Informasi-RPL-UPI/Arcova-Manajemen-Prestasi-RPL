import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

export default function FormBuilderLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-[#F2F7FF]">
      <header className="sticky top-0 z-40 border-b border-[#E1E9F7] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link
            href="/admin/manage/prestasi"
            className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[#2032B5] transition hover:bg-[#F0F2FF]"
          >
            <ArrowLeft className="size-4" />
            Kembali
          </Link>

          <div className="flex items-center gap-2 text-right">
            <div className="hidden size-9 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#2032B5] sm:flex">
              <FileText className="size-5" />
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8B90A8]">
                Form Builder
              </p>
              <h1 className="text-base font-bold text-[#17213A] sm:text-xl">
                Manajemen Form Kategori
              </h1>
            </div>
          </div>
        </div>
      </header>

      {children}
    </div>
  );
}
