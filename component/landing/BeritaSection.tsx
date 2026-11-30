import type { Berita } from "@/types/landing";
import Carousel, { CAROUSEL_ITEM_CLASS } from "./Carousel";

export default function BeritaSection({ items }: { items: Berita[] }) {
  return (
    <section id="berita" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 py-14 sm:px-8 lg:px-12">
      <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Berita RPL</h2>
      <p className="mt-2 text-sm text-slate-500">
        Ikuti kabar terbaru mengenai pencapaian dan kegiatan mahasiswa
        Rekayasa Perangkat Lunak UPI.
      </p>

      {items.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Belum ada berita.
        </p>
      ) : (
        <div className="mt-8">
          <Carousel label="Berita RPL">
            {items.map((b) => (
              <article
                key={b.id}
                className={`${CAROUSEL_ITEM_CLASS} flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm`}
              >
                {b.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={b.image} alt="" className="h-44 w-full shrink-0 object-cover" />
                ) : (
                  <div aria-hidden="true" className="h-44 w-full shrink-0 bg-gradient-to-br from-sky-200 via-indigo-200 to-amber-100" />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-snug text-slate-900">{b.title}</h3>
                  <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-slate-500">{b.excerpt}</p>
                  <a
                    href={b.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 rounded-lg bg-[#1006C9] px-4 py-2.5 text-center text-xs font-semibold text-white transition-colors hover:bg-[#0d05a3]"
                  >
                    Baca Selengkapnya &rarr;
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
