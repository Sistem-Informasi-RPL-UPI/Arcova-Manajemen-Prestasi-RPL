import type { DashboardData } from "@/types/dashboard";

const WARNA = ["#1006C9", "#F2C14E", "#24708D", "#E4572E", "#76B041", "#8E6C8A", "#5B5F97"];
const warnaGroup = (kode: string) => WARNA[(kode.charCodeAt(0) - 65) % WARNA.length];

/** conic-gradient dari persen tiap GRUP. Warna terkunci ke kode grup (A-G) agar tidak tertukar. */
function buatGradient(data: DashboardData["distribusiGroup"]): string {
  let mulai = 0;
  const bagian = data.map((d) => {
    const akhir = mulai + d.persen;
    const s = `${warnaGroup(d.kode)} ${mulai}% ${akhir}%`;
    mulai = akhir;
    return s;
  });
  return `conic-gradient(${bagian.join(",")})`;
}

/** Diagram lingkaran = ringkasan per GRUP (A-G seperti SIAK). Tabel rekap = per kategori. */
export default function DistribusiGroup({ data }: { data: DashboardData["distribusiGroup"] }) {
  return (
    <div className="rounded-xl bg-white p-6 shadow-sm lg:col-span-2">
      <h2 className="text-lg font-bold text-slate-900">Ringkasan per Kelompok</h2>
      <p className="text-sm text-slate-500">Komposisi poin berdasarkan kelompok pengalaman belajar</p>

      {data.length === 0 ? (
        <p className="mt-8 rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-500">
          Belum ada portofolio yang tercatat.
        </p>
      ) : (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
          <div
            role="img"
            aria-label="Diagram komposisi poin per kelompok"
            className="h-32 w-32 shrink-0 rounded-full p-7"
            style={{ background: buatGradient(data) }}
          >
            <div className="h-full w-full rounded-full bg-white" />
          </div>

          <ul className="max-w-xs space-y-3 text-xs text-slate-700">
            {data.map((d) => (
              <li key={d.groupId} className="flex items-start gap-2">
                <span
                  className="mt-0.5 inline-block h-3 w-3 shrink-0 rounded-sm"
                  style={{ backgroundColor: warnaGroup(d.kode) }}
                />
                <span>
                  {d.kode}. {d.nama} <strong>{d.poin} Poin ({d.persen}%)</strong>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
