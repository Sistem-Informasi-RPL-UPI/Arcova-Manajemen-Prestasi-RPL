import type { DashboardData } from "@/types/dashboard";

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export default function TrenBulanan({
  tren,
  tahun,
}: {
  tren: DashboardData["tren"];
  tahun: DashboardData["tahun"];
}) {
  const max = Math.max(0, ...tren.map((t) => t.poin));
  const adaData = max > 0;
  // Bulan dengan poin tertinggi diberi warna menonjol.
  const puncak = adaData ? tren.findIndex((t) => t.poin === max) : -1;

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm lg:col-span-3">
      <h2 className="text-lg font-bold text-slate-900">Tren Perolehan Poin Bulanan</h2>
      <p className="text-sm text-slate-500">
        {tahun ? `Poin yang diperoleh tiap bulan pada tahun ${tahun}` : "Belum ada data"}
      </p>

      {!adaData ? (
        <p className="mt-8 rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-500">
          Belum ada poin pada periode ini.
        </p>
      ) : (
        <div className="mt-8 flex h-44 items-end justify-between gap-2">
          {tren.map((t, i) => (
            <div key={t.bulan} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[10px] font-semibold text-slate-600">{t.poin > 0 ? t.poin : ""}</span>
              <div
                role="img"
                aria-label={`${BULAN[i]}: ${t.poin} poin`}
                className={`w-full rounded-t-md ${i === puncak ? "bg-[#2032B5]" : "bg-indigo-800"} ${t.poin === 0 ? "opacity-20" : ""}`}
                style={{ height: `${t.poin === 0 ? 2 : Math.max(4, (t.poin / max) * 80)}%` }}
              />
              <span className="text-[10px] text-slate-500 sm:text-xs">{BULAN[i]}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
