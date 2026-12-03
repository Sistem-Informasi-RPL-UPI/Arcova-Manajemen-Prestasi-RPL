import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { cariMahasiswa, type HasilCari } from "@/lib/services/pencarianService";
import { kataKunci } from "@/lib/pengguna/validasi";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function satu(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

function inisial(nama: string): string {
  const huruf = nama
    .replace(/[^\p{L}\s]/gu, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0]!.toUpperCase());
  return huruf.join("") || "?";
}

function KartuHasil({ m }: { m: HasilCari }) {
  return (
    <li>
      <Link
        href={`/mahasiswa/${m.id}`}
        className="flex h-full items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        <span
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8EBFF] text-sm font-bold text-[#1006C9]"
        >
          {inisial(m.nama)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-slate-900">{m.nama}</span>
          <span className="mt-0.5 block text-xs text-slate-500">Angkatan {m.angkatan}</span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block text-base font-extrabold text-[#1006C9]">{m.poin}</span>
          <span className="block text-[10px] uppercase tracking-wide text-slate-400">
            poin &middot; {m.totalPrestasi} prestasi
          </span>
        </span>
      </Link>
    </li>
  );
}

function hrefHalaman(q: string, page: number) {
  const sp = new URLSearchParams({ q });
  if (page > 1) sp.set("page", String(page));
  return `/cari?${sp.toString()}`;
}

async function Hasil({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const sp = await searchParams;
  const q = satu(sp.q).trim();
  const kata = kataKunci(q);
  const butirKata = kata.join(" ");

  return (
    <>
      {butirKata.length < 2 ? (
        <p className="text-sm text-slate-500">
          {q ? "Kata kunci minimal 2 karakter." : "Ketik nama mahasiswa di kolom pencarian di atas untuk melihat portofolionya."}
        </p>
      ) : (
        <HasilDaftar q={q} halaman={Number(satu(sp.page)) || 1} />
      )}
    </>
  );
}

async function HasilDaftar({ q, halaman }: { q: string; halaman: number }) {
  const data = await cariMahasiswa(q, halaman);

  if (data.total === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
        <p className="text-sm font-semibold text-slate-700">
          Tidak ada mahasiswa dengan nama &ldquo;{q}&rdquo;.
        </p>
        <p className="mt-1 text-xs text-slate-500">Coba periksa ejaan atau gunakan sebagian nama saja.</p>
      </div>
    );
  }

  return (
    <>
      <p className="mt-6 text-sm text-slate-600" aria-live="polite">
        {data.total} mahasiswa ditemukan untuk &ldquo;{q}&rdquo;
      </p>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((m) => (
          <KartuHasil key={m.id} m={m} />
        ))}
      </ul>

      {data.totalPages > 1 && (
        <nav aria-label="Halaman hasil" className="mt-8 flex items-center justify-between gap-3 text-sm">
          {data.page > 1 ? (
            <Link
              href={hrefHalaman(q, data.page - 1)}
              className="rounded-full border border-slate-200 px-4 py-2 font-medium text-slate-700 hover:bg-slate-50"
            >
              &larr; Sebelumnya
            </Link>
          ) : (
            <span />
          )}
          <span className="text-slate-500">
            Halaman {data.page} dari {data.totalPages}
          </span>
          {data.page < data.totalPages ? (
            <Link
              href={hrefHalaman(q, data.page + 1)}
              className="rounded-full border border-slate-200 px-4 py-2 font-medium text-slate-700 hover:bg-slate-50"
            >
              Berikutnya &rarr;
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}

export default function CariPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="px-5 py-8 sm:px-8 lg:px-12">
      <main className="mx-auto max-w-[1440px]">
        <h1 className="mb-5 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">Cari Mahasiswa</h1>
        <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-slate-100" />}>
          <Hasil searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
