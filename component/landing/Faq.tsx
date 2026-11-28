/**
 * FAQ memakai <details> bawaan HTML, jadi tidak butuh JavaScript.
 * Pertanyaan sengaja disesuaikan dengan konsep sistem (tanpa verifikasi admin,
 * bukan pengganti SIAK). Silakan ubah isinya.
 */
const faqs = [
  {
    q: "Apakah seluruh data portofolio dapat diakses secara publik?",
    a: "Profil mahasiswa bisa dibuka pengunjung dalam tampilan baca saja. Yang ditampilkan hanya informasi dasar, total poin, dan daftar kegiatan. Berkas bukti tidak ditampilkan.",
  },
  {
    q: "Apakah sistem ini menggantikan SIAK UPI?",
    a: "Tidak. Pelaporan prestasi resmi tetap dilakukan melalui SIAK sesuai prosedur UPI. Sistem ini membantu mengelola portofolio dan melihat perolehan poin berdasarkan pedoman.",
  },
  {
    q: "Bagaimana poin dihitung?",
    a: "Poin dihitung otomatis dari isian tiap kategori mengikuti aturan pedoman UPI, lalu dijumlahkan menjadi total poin di dashboard.",
  },
  {
    q: "Bagaimana mengubah atau menghapus data portofolio?",
    a: "Masuk, buka menu Manage, pilih kategori, lalu gunakan tombol Edit atau Hapus pada baris data. Poin dihitung ulang otomatis.",
  },
];

export default function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 py-14 sm:px-8 lg:px-12">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_2fr]">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#1006C9]">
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
          {faqs.map((f) => (
            <details
              key={f.q}
              className="group rounded-lg border border-slate-200 bg-white px-5 py-4 open:shadow-sm"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
                {f.q}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-500">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
