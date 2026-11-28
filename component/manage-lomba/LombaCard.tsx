import type { Lomba } from "@/Data/admin-lomba/lombaData";

interface LombaCardProps {
  lomba: Lomba;
  onEdit: (lomba: Lomba) => void;
  onDelete: (lomba: Lomba) => void;
  onToggle: (id: number) => void;
}

const bannerStyles = {
  blue: "bg-gradient-to-br from-[#071B9A] to-[#1762E8]",
  green: "bg-gradient-to-br from-[#006447] to-[#0BAA75]",
  navy: "bg-gradient-to-br from-[#102B78] to-[#2462DF]",
  dark: "bg-gradient-to-br from-[#182235] to-[#171638]",
};

// Judul banner khusus untuk 4 data awal (berdasarkan kode)
const bannerTitles: Record<string, string> = {
  "LMB-001": "IEEExtreme 20.0",
  "LMB-002": "SMART IT COMPETITION 2026",
  "LMB-003": "GEMASTIK XVIII",
  "LMB-004": "RPL HACKATHON & DESIGN FEST",
};

export default function LombaCard({
  lomba,
  onEdit,
  onDelete,
  onToggle,
}: LombaCardProps) {
  const hasPoster = !!lomba.poster;
  const isSeed = lomba.code in bannerTitles;
  const bannerTitle = bannerTitles[lomba.code] ?? lomba.title;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {/* Banner */}
      <div
        className={`relative flex h-44 flex-col items-center justify-center overflow-hidden px-5 text-center text-white ${
          hasPoster ? "bg-slate-900" : bannerStyles[lomba.banner]
        }`}
      >
        {/* Poster (kalau ada) */}
        {hasPoster && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lomba.poster}
              alt={lomba.title}
              className="absolute inset-0 h-full w-full object-cover"
            />
            {/* gradien gelap tipis supaya badge tetap terbaca */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/20" />
          </>
        )}

        <span
          className={`absolute left-4 top-4 z-10 rounded-full px-3 py-1 text-[10px] font-semibold ${
            lomba.status === "tayang"
              ? "bg-emerald-500 text-white"
              : "bg-amber-500 text-white"
          }`}
        >
          {lomba.status === "tayang" ? "● Tayang" : "Draft"}
        </span>

        <span className="absolute right-4 top-4 z-10 rounded bg-black/30 px-2 py-1 text-[10px] font-semibold">
          {lomba.code}
        </span>

        {/* Konten banner (hanya kalau tidak ada poster) */}
        {!hasPoster && (
          <>
            {lomba.banner === "blue" && (
              <span className="relative mb-2 rounded-full bg-white/15 px-3 py-1 text-[10px]">
                {"</>"} ⚙
              </span>
            )}

            {lomba.banner === "green" && (
              <span className="relative mb-2 rounded bg-black/15 px-3 py-1 text-[10px] font-bold tracking-wider">
                {lomba.category}
              </span>
            )}

            {lomba.banner === "navy" && (
              <span className="relative mb-2 text-3xl">🏆</span>
            )}

            {lomba.banner === "dark" && (
              <span className="relative mb-2 rounded bg-white/10 px-3 py-1 text-[10px]">
                ▣ {lomba.category}
              </span>
            )}

            <h3 className="relative line-clamp-3 max-w-sm text-lg font-bold leading-tight">
              {bannerTitle}
            </h3>

            {lomba.banner === "blue" && (
              <span className="relative mt-2 rounded-full bg-yellow-400 px-3 py-1 text-[10px] font-bold text-slate-900">
                {lomba.category}
              </span>
            )}

            {isSeed && lomba.banner === "green" && (
              <span className="relative mt-2 rounded-full bg-white px-3 py-1 text-[10px] font-bold text-emerald-700">
                TOTAL HADIAH Rp10.000.000
              </span>
            )}

            {isSeed && lomba.banner === "navy" && (
              <span className="relative mt-2 text-[10px] text-blue-100">
                Pagelaran Mahasiswa Nasional Bidang TIK
              </span>
            )}

            {isSeed && lomba.banner === "dark" && (
              <span className="relative mt-2 text-[10px] text-slate-300">
                Universitas Pendidikan Indonesia • Cibiru
              </span>
            )}
          </>
        )}
      </div>

      {/* Informasi */}
      <div className="p-4">
        <h4 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-slate-900">
          {lomba.title}
        </h4>

        <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
          <span>▢</span>
          <span>
            Tenggat:{" "}
            <strong className="font-semibold text-slate-800">
              {lomba.date}
            </strong>
          </span>
        </div>

        <a
          href={lomba.link}
          target="_blank"
          rel="noreferrer"
          className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-[10px] text-slate-500 transition hover:bg-slate-100"
        >
          <span className="truncate">↗ {lomba.link}</span>
          <span className="shrink-0 font-bold text-blue-700">
            Tes Link ↗
          </span>
        </a>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => onToggle(lomba.id)}
            className="flex items-center gap-2 text-xs text-slate-600"
            aria-label="Ubah status tayang"
          >
            <span
              className={`relative h-4 w-8 rounded-full transition ${
                lomba.status === "tayang" ? "bg-blue-700" : "bg-slate-300"
              }`}
            >
              <span
                className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${
                  lomba.status === "tayang" ? "left-4" : "left-0.5"
                }`}
              />
            </span>
            {lomba.status === "tayang" ? "Tampil" : "Sembunyi"}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(lomba)}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <span>✎</span> Edit
            </button>

            <button
              type="button"
              onClick={() => onDelete(lomba)}
              aria-label="Hapus lomba"
              title="Hapus"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <svg
                viewBox="0 0 24 24"
                width="15"
                height="15"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}