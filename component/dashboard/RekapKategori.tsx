import type { DashboardData } from "@/types/dashboard";

/** Tabel rekap per KATEGORI, dikelompokkan di bawah judul grup (A, B, C, ...) seperti SIAK. */
export default function RekapKategori({
  rekap,
  totalPoin,
}: {
  rekap: DashboardData["rekap"];
  totalPoin: number;
}) {
  const grup: { groupId: string; kode: string; nama: string; items: DashboardData["rekap"] }[] = [];
  for (const r of rekap) {
    let g = grup.find((x) => x.groupId === r.groupId);
    if (!g) {
      g = { groupId: r.groupId, kode: r.kodeGroup, nama: r.groupNama, items: [] };
      grup.push(g);
    }
    g.items.push(r);
  }

  return (
    <section className="rounded-xl bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
        <h2 className="text-lg font-bold text-slate-900">Rekapitulasi Pengalaman Belajar & Prestasi</h2>
        <span className="rounded-full border border-blue-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-blue-800">
          Total Poin: {totalPoin}
        </span>
      </div>

      {grup.map((g) => (
        <div key={g.groupId} className="pt-5">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
            {g.kode}. {g.nama}
          </h3>
          {g.items.map((item) => (
            <div
              key={item.categoryId}
              className="flex flex-col justify-between gap-3 border-b border-slate-100 py-4 last:border-0 sm:flex-row sm:items-center"
            >
              <span className="text-sm font-semibold text-slate-800">{item.nama}</span>
              <div className="flex shrink-0 items-center gap-3">
                <span className="font-bold text-[#2032B5]">{item.poin} Poin</span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    item.kegiatan > 0 ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {item.kegiatan} Kegiatan
                </span>
              </div>
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}
