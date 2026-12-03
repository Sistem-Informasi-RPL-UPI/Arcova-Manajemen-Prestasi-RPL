import type { Metadata } from "next";
import FilesDemoClient from "@/component/files/FilesDemoClient";

export const metadata: Metadata = {
  title: "Demo Upload Vercel Blob | Arcova",
};

export default function FilesDemoPage() {
  return (
    <div className="min-h-screen bg-[#F2F3FF] px-5 py-8 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Demo Upload Vercel Blob &amp; Tabel Files
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Contoh halaman dengan section upload gambar/PDF dan daftar file dari
            database.
          </p>
        </div>

        <FilesDemoClient />
      </div>
    </div>
  );
}
