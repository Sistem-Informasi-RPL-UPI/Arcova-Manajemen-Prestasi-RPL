import { prisma } from "@/lib/prisma";
import type { Berita } from "@/types/landing";
import Carousel from "./Carousel";
import { CAROUSEL_ITEM_CLASS } from "./carouselStyles";

export default async function BeritaSection({ items }: { items?: Berita[] }) {
  const beritaList: Berita[] =
    items ??
    (
      await prisma.berita.findMany({
        orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      })
    ).map((b) => ({
      id: b.id,
      title: b.title,
      excerpt: b.excerpt,
      image: b.image || undefined,
      url: b.url,
    }));

  return (
    <section id="berita" className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-5 py-10 sm:px-8 sm:py-12 lg:px-12">
      <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Berita RPL</h2>
      <p className="mt-2 text-sm text-slate-500">
        Ikuti kabar terbaru mengenai pencapaian dan kegiatan mahasiswa
        Rekayasa Perangkat Lunak UPI.
      </p>

      {beritaList.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Belum ada berita.
        </p>
      ) : (
        <div className="mt-8">
          <Carousel label="Berita RPL">
            {beritaList.map((b) => (
              <article
                key={b.id}
                className={`${CAROUSEL_ITEM_CLASS} flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm`}
              >
                {b.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={b.image} alt="" className="aspect-[16/9] w-full shrink-0 object-cover" />
                ) : (
                  <div aria-hidden="true" className="aspect-[16/9] w-full shrink-0 bg-gradient-to-br from-sky-200 via-indigo-200 to-amber-100" />
                )}
                <div className="flex flex-1 flex-col p-3.5 sm:p-5">
                  <h3 className="line-clamp-2 text-xs font-bold leading-snug text-slate-900 sm:text-sm">{b.title}</h3>
                  <p className="mt-1.5 line-clamp-3 flex-1 text-[11px] leading-relaxed text-slate-500 sm:mt-2 sm:text-xs">{b.excerpt}</p>
                  <a
                    href={b.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 rounded-lg bg-[#2032B5] px-3 py-2 text-center text-[11px] font-semibold text-white transition-colors hover:bg-[#182696] sm:mt-4 sm:px-4 sm:py-2.5 sm:text-xs"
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
