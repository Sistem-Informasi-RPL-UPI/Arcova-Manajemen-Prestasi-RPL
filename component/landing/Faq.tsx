/** FAQ landing page: tiga pertanyaan sesuai desain UI. */
const faqs = [
  {
    q: "Apakah seluruh data karya dapat diakses secara publik?",
    a: "Tidak seluruhnya. Pengunjung hanya dapat melihat informasi profil dan portofolio yang ditampilkan secara publik. Berkas bukti pribadi tidak ditampilkan.",
  },
  {
    q: "Kapan batas waktu pengunggahan dan revisi berkas?",
    a: "Pengelolaan dan pembaruan portofolio dapat dilakukan mahasiswa melalui menu Manage. Perhatikan ketentuan dan jadwal resmi yang ditetapkan oleh program studi.",
  },
  {
    q: "Apa perbedaan fungsi pengunggahan portofolio mahasiswa?",
    a: "Portofolio digunakan untuk mendokumentasikan pengalaman, kegiatan, dan prestasi mahasiswa serta membantu memperkirakan poin berdasarkan pedoman. Pelaporan prestasi resmi tetap mengikuti prosedur SIAK UPI.",
  },
];

export default function Faq() {
  return (
    <section
      id="faq"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-5 py-10 sm:px-8 sm:py-12 lg:px-12"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_2fr]">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#2032B5]">
            Bantuan &amp; Regulasi
          </p>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Pertanyaan Sering Diajukan
          </h2>
          <p className="mt-3 text-sm text-slate-500">
            Pedoman umum teknis pengelolaan data portofolio dan perolehan poin.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-lg border border-slate-200 bg-white px-5 py-4 open:shadow-sm"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
                {faq.q}
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-500">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
