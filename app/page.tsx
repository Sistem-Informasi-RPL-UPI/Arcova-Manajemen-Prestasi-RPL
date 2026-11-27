
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F2F3FF] px-5 py-6 sm:px-8 lg:px-12">

      <main className="mx-auto max-w-[1440px] space-y-6">

        {/* Welcome Section */}
        <section className="flex flex-col items-start justify-between gap-5 rounded-xl bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">

          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Halo, Najwa Zahra!
            </h1>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-800">
                Angkatan 2024
              </span>

              <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-800">
                NIM: 2409812
              </span>
            </div>
          </div>

          {/* Point Card */}
          <div className="flex h-20 w-32 flex-col items-center justify-center rounded-xl bg-[#1006C9] text-white">
            <span className="text-xl font-bold">107</span>
            <span className="text-xs">Poin</span>
            <span className="text-[10px] text-indigo-200">
              Target: 100
            </span>
          </div>

        </section>

        {/* Dashboard Statistics */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-5">

          {/* Monthly Points */}
          <div className="rounded-xl bg-white p-6 shadow-sm lg:col-span-3">
            <h2 className="text-lg font-bold text-slate-900">
              Tren Perolehan Poin Bulanan
            </h2>

            <p className="text-sm text-slate-500">
              Perkembangan akumulasi poin sepanjang tahun 2026
            </p>

            <div className="mt-8 flex h-40 items-end justify-between gap-2">
              {[
                ["Jan", 5],
                ["Feb", 5],
                ["Mar", 30],
                ["Apr", 5],
                ["Mei", 40],
                ["Jun", 18],
                ["Jul", 5],
                ["Agu", 30],
                ["Sep", 18],
                ["Okt", 30],
                ["Nov", 32],
                ["Des", 52],
              ].map(([month, height], index) => (
                <div
                  key={month}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <div
                    className={`w-full rounded-t-md ${
                      index === 11
                        ? "bg-[#1006C9]"
                        : index === 5 || index === 8
                          ? "bg-sky-300"
                          : "bg-indigo-800"
                    }`}
                    style={{ height: `${height}%` }}
                  />

                  <span className="text-[10px] text-slate-500 sm:text-xs">
                    {month}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Category */}
          <div className="rounded-xl bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="text-lg font-bold text-slate-900">
              Kelompok
            </h2>

            <p className="text-sm text-slate-500">
              Komposisi sebaran kategori portofolio mahasiswa
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-6">

              <div className="h-32 w-32 rounded-full bg-[conic-gradient(#1006C9_0%_53%,#F2C14E_53%_82%,#24708D_82%_100%)] p-7">
                <div className="h-full w-full rounded-full bg-white" />
              </div>

              <div className="space-y-3 text-xs text-slate-700">
                <p>
                  <span className="mr-2 inline-block h-3 w-3 rounded-sm bg-[#1006C9]" />
                  Proyek (Kat D) <strong>45 Pts (53%)</strong>
                </p>

                <p>
                  <span className="mr-2 inline-block h-3 w-3 rounded-sm bg-[#F2C14E]" />
                  Prestasi (Kat B) <strong>25 Pts (29%)</strong>
                </p>

                <p>
                  <span className="mr-2 inline-block h-3 w-3 rounded-sm bg-[#24708D]" />
                  Organisasi (Kat C) <strong>15 Pts (18%)</strong>
                </p>
              </div>

            </div>
          </div>

        </section>

        {/* Recap Section */}
        <section className="rounded-xl bg-white p-6 shadow-sm sm:p-8">

          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
            <h2 className="text-lg font-bold text-slate-900">
              Rekapitulasi Pengalaman Belajar & Prestasi
            </h2>

            <span className="rounded-full border border-blue-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-blue-800">
              Total Poin: 107 Poin
            </span>
          </div>

          {[
            {
              title: "Pengalaman Belajar dari Perolehan Sertifikat Kompetensi",
              points: 27,
              activities: 1,
            },
            {
              title: "Pengalaman Belajar dari Kepanitiaan",
              points: 0,
              activities: 0,
            },
            {
              title: "Jabatan dalam Organisasi",
              points: 18,
              activities: 1,
            },
            {
              title: "Pengalaman Belajar dari Pelatihan / Workshop",
              points: 27,
              activities: 1,
            },
            {
              title: "Pengalaman Belajar dan Prestasi dari Kompetisi",
              points: 35,
              activities: 1,
            },
          ].map((item, index) => (
            <div
              key={index}
              className="flex flex-col justify-between gap-3 border-b border-slate-100 py-5 last:border-0 sm:flex-row sm:items-center"
            >
              <h3 className="text-sm font-semibold text-slate-800">
                {index + 1}. {item.title}
              </h3>

              <div className="flex shrink-0 items-center gap-3">
                <span className="font-bold text-[#1006C9]">
                  {item.points} Poin
                </span>

                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                  {item.activities} Kegiatan
                </span>
              </div>
            </div>
          ))}

        </section>

      </main>
    </div>
  );
}
