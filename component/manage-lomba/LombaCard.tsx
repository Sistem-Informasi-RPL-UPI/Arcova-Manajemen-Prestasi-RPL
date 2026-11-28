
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

export default function LombaCard({
  lomba,
  onEdit,
  onDelete,
  onToggle,
}: LombaCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {/* Banner */}
      <div
        className={`relative flex h-44 flex-col items-center justify-center px-5 text-center text-white ${bannerStyles[lomba.banner]}`}
      >
        <span
          className={`absolute left-4 top-4 rounded-full px-3 py-1 text-[10px] font-semibold ${
            lomba.status === "tayang"
              ? "bg-emerald-500 text-white"
              : "bg-amber-500 text-white"
          }`}
        >
          {lomba.status === "tayang" ? "● Tayang" : "Draft"}
        </span>

        <span className="absolute right-4 top-4 rounded bg-black/30 px-2 py-1 text-[10px] font-semibold">
          {lomba.code}
        </span>

        {lomba.banner === "blue" && (
          <span className="mb-2 rounded-full bg-white/15 px-3 py-1 text-[10px]">
            {"</>"} ⚙
          </span>
        )}

        {lomba.banner === "green" && (
          <span className="mb-2 rounded bg-black/15 px-3 py-1 text-[10px] font-bold tracking-wider">
            {lomba.category}
          </span>
        )}

        {lomba.banner === "navy" && (
          <span className="mb-2 text-3xl">🏆</span>
        )}

        {lomba.banner === "dark" && (
          <span className="mb-2 rounded bg-white/10 px-3 py-1 text-[10px]">
            ▣ {lomba.category}
          </span>
        )}

        <h3 className="max-w-sm text-lg font-bold leading-tight">
          {lomba.banner === "blue"
            ? "IEEExtreme 20.0"
            : lomba.banner === "green"
              ? "SMART IT COMPETITION 2026"
              : lomba.banner === "navy"
                ? "GEMASTIK XVIII"
                : "RPL HACKATHON & DESIGN FEST"}
        </h3>

        {lomba.banner === "blue" && (
          <span className="mt-2 rounded-full bg-yellow-400 px-3 py-1 text-[10px] font-bold text-slate-900">
            {lomba.category}
          </span>
        )}

        {lomba.banner === "green" && (
          <span className="mt-2 rounded-full bg-white px-3 py-1 text-[10px] font-bold text-emerald-700">
            TOTAL HADIAH Rp10.000.000
          </span>
        )}

        {lomba.banner === "navy" && (
          <span className="mt-2 text-[10px] text-blue-100">
            Pagelaran Mahasiswa Nasional Bidang TIK
          </span>
        )}

        {lomba.banner === "dark" && (
          <span className="mt-2 text-[10px] text-slate-300">
            Universitas Pendidikan Indonesia • Cibiru
          </span>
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
