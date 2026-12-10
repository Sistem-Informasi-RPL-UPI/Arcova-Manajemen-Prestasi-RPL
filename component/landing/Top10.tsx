import Link from "next/link";
import type { TopStudent } from "@/types/landing";

function PodiumCard({ s }: { s: TopStudent }) {
  const first = s.rank === 1;
  const order =
    s.rank === 1 ? "md:order-2" : s.rank === 2 ? "md:order-1" : "md:order-3";

  return (
    <Link
      href={`/mahasiswa/${s.profileId}`}
      className={`${order} flex w-full max-w-[440px] flex-col rounded-xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md md:w-[calc((100%-2.5rem)/3)] ${
        first ? "border-amber-400 bg-amber-50/40" : "border-sky-200"
      }`}
    >
      <div className="flex items-center justify-between">
        <span
          className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
            first ? "bg-amber-100 text-amber-800" : "bg-sky-50 text-sky-800"
          }`}
        >
          Peringkat #{s.rank}
        </span>
        <span
          className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
            first ? "bg-amber-100 text-amber-800" : "bg-sky-50 text-sky-800"
          }`}
        >
          {s.totalPoin} Poin
        </span>
      </div>

      <h3 className="mt-4 text-lg font-bold text-slate-900">{s.name}</h3>
      <p className="mt-1 text-xs text-slate-500">
        S1 Rekayasa Perangkat Lunak &bull; Angkatan {s.angkatan}
      </p>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
        <span className="text-slate-500">
          {s.jumlahPortofolio} Portofolio Tercatat
        </span>
        <span className="font-semibold text-[#2032B5]">Detail &rarr;</span>
      </div>
    </Link>
  );
}

export default function Top10({ students }: { students: TopStudent[] }) {
  const sorted = [...students].sort((a, b) => a.rank - b.rank);
  const podium = sorted.slice(0, 3);
  const rest = sorted.slice(3, 10);

  return (
    <section id="top-10" className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-5 py-10 sm:px-8 sm:py-12 lg:px-12">
      <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
        Top 10 Mahasiswa Berprestasi
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-slate-500">
        Pemeringkatan akumulasi poin prestasi kompetisi, rekognisi akademik,
        dan keaktifan berkarya mahasiswa S1 RPL UPI.
      </p>

      {sorted.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Belum ada data peringkat.
        </p>
      ) : (
        <>
          <div className="mt-8 flex flex-wrap justify-center gap-5">
            {podium.map((s) => (
              <PodiumCard key={s.profileId} s={s} />
            ))}
          </div>

          {rest.length > 0 && (
            <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <span>Daftar peringkat 4 sampai 10</span>
                <span>Total poin</span>
              </div>
              <ul>
                {rest.map((s) => (
                  <li key={s.profileId} className="border-b border-slate-100 last:border-0">
                    <Link
                      href={`/mahasiswa/${s.profileId}`}
                      className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-slate-50"
                    >
                      <span className="w-8 text-sm font-bold text-slate-400">
                        #{s.rank}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-slate-900">
                          {s.name}
                        </span>
                        <span className="block text-xs text-slate-500">
                          Angkatan {s.angkatan} &bull; {s.jumlahPortofolio} portofolio
                        </span>
                      </span>
                      <span className="rounded-md bg-sky-50 px-3 py-1 text-xs font-bold text-sky-800">
                        {s.totalPoin} Poin
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}
