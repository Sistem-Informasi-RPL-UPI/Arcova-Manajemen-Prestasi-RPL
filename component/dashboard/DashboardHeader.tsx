import type { DashboardData } from "@/types/dashboard";

export default function DashboardHeader({ data, currentUser = true }: { data: DashboardData["mahasiswa"]; currentUser?: boolean }) {
  return (
    <section className="flex flex-col items-start justify-between gap-5 rounded-xl bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl"> {currentUser ? `Halo, ${data.nama}` : `${data.nama}` }</h1>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-800">
            Angkatan {data.angkatan}
          </span>
          <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-800">
            NIM: {data.nim}
          </span>
        </div>
      </div>

      <div className="flex h-20 w-32 flex-col items-center justify-center rounded-xl bg-[#2032B5] text-white">
        <span className="text-xl font-bold">{data.totalPoin}</span>
        <span className="text-xs">Total Poin</span>
        <span className="text-[10px] text-indigo-200">Target: {data.targetPoin}</span>
      </div>
    </section>
  );
}
