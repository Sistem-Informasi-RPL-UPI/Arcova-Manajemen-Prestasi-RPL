import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Dekorasi latar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-28 h-72 w-72 rounded-full bg-amber-300/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 top-10 h-72 w-72 rounded-full bg-sky-300/60 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1440px] px-5 pb-12 pt-12 sm:px-8 sm:pb-16 sm:pt-16 lg:px-12">
        <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
          Koleksi Portofolio, Rekam Prestasi &amp; Karya Mahasiswa S1 Rekayasa
          Perangkat Lunak
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          Satu wadah untuk mengarsipkan proyek rekayasa, keaktifan organisasi,
          dan pencapaian akademik menjelang evaluasi kurikulum dan sidang
          yudisium.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          {/* Mulai Catat Prestasi: halaman Manage (perlu login, dijaga tugas Auth) */}
          <Link
            href="/manage"
            className="rounded-lg bg-[#2032B5] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#182696]"
          >
            Mulai Catat Prestasi
          </Link>
          <Link
            href="#top-10"
            className="rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            Lihat Top 10 Mahasiswa
          </Link>
        </div>

        <p className="mt-5 text-xs text-slate-500">
          Pelaporan resmi tetap dilakukan melalui SIAK UPI.
        </p>
      </div>
    </section>
  );
}
