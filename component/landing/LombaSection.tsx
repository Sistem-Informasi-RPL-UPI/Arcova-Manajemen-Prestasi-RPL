import type { Lomba } from "@/types/landing";
import { formatTanggal } from "@/lib/format";
import Carousel from "./Carousel";
import { CAROUSEL_ITEM_CLASS } from "./carouselStyles";

export default function LombaSection({ items }: { items: Lomba[] }) {
  return (
    <section id="lomba" className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-5 py-10 sm:px-8 sm:py-12 lg:px-12">
      <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Info Lomba</h2>
      <p className="mt-2 text-sm text-slate-500">
        Temukan berbagai informasi kompetisi dan perlombaan untuk mahasiswa
        Rekayasa Perangkat Lunak.
      </p>

      {items.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Belum ada info lomba.
        </p>
      ) : (
        <div className="mt-8">
          <Carousel label="Info Lomba">
            {items.map((l) => (
              <article
                key={l.id}
                className={`${CAROUSEL_ITEM_CLASS} flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm`}
              >
                {l.posterUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={l.posterUrl} alt={`Poster ${l.title}`} className="h-44 w-full shrink-0 object-cover" />
                ) : (
                  <div aria-hidden="true" className="h-44 w-full shrink-0 bg-gradient-to-br from-indigo-300 via-sky-200 to-amber-100" />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-snug text-slate-900">{l.title}</h3>
                  <p className="mt-2 flex-1 text-xs text-slate-500">
                    Tenggat: <strong className="text-slate-700">{formatTanggal(l.tanggal)}</strong>
                  </p>
                  <a
                    href={l.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 rounded-lg bg-[#2032B5] px-4 py-2.5 text-center text-xs font-semibold text-white transition-colors hover:bg-[#182696]"
                  >
                    Lihat Lomba &rarr;
                  </a>
                </div>
              </article>
            ))}
          </Carousel>
        </div>
      )}
    </section>
  );
}
