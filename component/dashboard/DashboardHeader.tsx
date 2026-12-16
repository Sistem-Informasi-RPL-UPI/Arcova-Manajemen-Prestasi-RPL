import type { DashboardData } from "@/types/dashboard";

export default function DashboardHeader({
  data,
  currentUser = true,
}: {
  data: DashboardData["mahasiswa"];
  currentUser?: boolean;
}) {
  return (
    <section className="flex flex-col items-start justify-between gap-5 rounded-xl bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
      {/* Foto dan identitas mahasiswa */}
      <div className="flex items-center gap-4">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full bg-slate-200">
          {data.foto ? (
            <img
              src={data.foto}
              alt={`Foto ${data.nama}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-slate-500">
              {data.nama.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        <div>
          {/* Nama mahasiswa */}
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            {currentUser ? `Halo, ${data.nama}` : data.nama}
          </h1>

          {/* Email ditampilkan di dashboard dan profil publik */}
          {data.email && (
            <p className="mt-1 text-sm text-slate-500">
              {data.email}
            </p>
          )}

          {/* Informasi mahasiswa */}
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-800">
              Angkatan {data.angkatan}
            </span>

            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-800">
              NIM: {data.nim}
            </span>
          </div>
        </div>
      </div>

      {/* Total poin prestasi */}
      <div className="flex h-20 w-32 shrink-0 flex-col items-center justify-center rounded-xl bg-[#2032B5] text-white">
        <span className="text-xl font-bold">
          {data.totalPoin}
        </span>

        <span className="text-xs">
          Total Poin
        </span>

        <span className="text-[10px] text-indigo-200">
          Target: {data.targetPoin}
        </span>
      </div>
    </section>
  );
}
