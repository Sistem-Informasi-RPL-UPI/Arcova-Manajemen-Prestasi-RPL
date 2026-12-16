import Link from "next/link";

export default function CtaSection() {
  return (
    <section className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-5 py-10 sm:px-8 sm:py-12 lg:px-12">
      <div className="flex flex-col items-start justify-between gap-6 rounded-xl bg-[#2032B5] px-8 py-10 text-white sm:flex-row sm:items-center">
        <div>
          <h2 className="max-w-4xl text-2xl font-extrabold leading-snug sm:text-3xl">
            Siap merapikan rekam jejak akademik &amp; karya perangkat lunak Anda?
          </h2>
          <p className="mt-3 max-w-full text-sm text-indigo-200">
            Mulai kelola berkas portofolio Anda hari ini agar siap saat
            pelaporan SKPI dan sidang akhir.
          </p>
        </div>
        <Link
          href="/manage"
          className="shrink-0 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#2032B5] transition-colors hover:bg-indigo-50"
        >
          Mulai Sekarang
        </Link>
      </div>
    </section>
  );
}
