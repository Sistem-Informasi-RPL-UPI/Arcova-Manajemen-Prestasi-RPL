function Shimmer({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-[#E4ECF9] ${className}`}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Profile Header Card */}
      <div className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
        <div className="space-y-3">
          <Shimmer className="h-8 w-56 rounded-xl" />
          <div className="flex flex-wrap gap-2">
            <Shimmer className="h-6 w-28 rounded-full bg-[#8DCCF1]/35" />
            <Shimmer className="h-6 w-32 rounded-full" />
          </div>
        </div>
        <div className="flex h-20 w-32 flex-col items-center justify-center gap-1.5 rounded-xl bg-[#2032B5]/10 p-3">
          <Shimmer className="h-6 w-12 bg-[#2032B5]/25" />
          <Shimmer className="h-3 w-16 bg-[#2032B5]/20" />
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-3">
          <Shimmer className="h-5 w-44" />
          <Shimmer className="mt-2 h-3 w-64" />
          <div className="mt-8 flex h-44 items-end gap-3">
            {[35, 60, 45, 85, 50, 70, 40, 90, 65, 55, 75, 45].map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className="flex-1 animate-pulse rounded-t-md bg-[#E4ECF9]"
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-2">
          <Shimmer className="h-5 w-40 self-start" />
          <div className="my-6 h-40 w-40 animate-pulse rounded-full border-[18px] border-[#E4ECF9] bg-transparent" />
          <div className="flex w-full justify-center gap-3">
            <Shimmer className="h-3 w-16" />
            <Shimmer className="h-3 w-16 bg-[#8DCCF1]/40" />
            <Shimmer className="h-3 w-16 bg-[#FFD166]/45" />
          </div>
        </div>
      </div>

      {/* Recap Table Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <Shimmer className="h-5 w-48" />
        <div className="mt-5 space-y-3">
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 px-4 py-3"
            >
              <Shimmer className="h-4 w-1/2" />
              <Shimmer className="h-5 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ManageSkeleton() {
  return (
    <div className="page-shell">
      <div className="page-container space-y-6">
        {/* Header Card */}
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
          <div className="space-y-3">
            <Shimmer className="h-8 w-52 rounded-xl" />
            <div className="flex gap-2">
              <Shimmer className="h-6 w-28 rounded-full bg-[#8DCCF1]/35" />
              <Shimmer className="h-6 w-32 rounded-full" />
            </div>
          </div>
          <Shimmer className="h-20 w-32 rounded-xl bg-[#2032B5]/10" />
        </div>

        {/* Category Selector Cards */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <Shimmer className="h-5 w-40" />
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((card) => (
              <div
                key={card}
                className="space-y-3 rounded-xl border border-slate-100 p-4"
              >
                <Shimmer className="h-4 w-3/4" />
                <Shimmer className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        </div>

        {/* Table Card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <Shimmer className="h-5 w-48" />
            <Shimmer className="h-9 w-28 rounded-lg bg-[#2032B5]/15" />
          </div>
          <div className="mt-5 space-y-3">
            {[1, 2, 3].map((row) => (
              <Shimmer key={row} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function LandingTopDanLombaSkeleton() {
  return (
    <div className="space-y-6">
      {/* Top 10 Skeleton */}
      <section className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12">
        <Shimmer className="h-8 w-72 rounded-xl" />
        <Shimmer className="mt-3 h-4 w-96 max-w-full" />
        <div className="mt-8 flex flex-wrap justify-center gap-5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`w-full max-w-[440px] space-y-4 rounded-xl border bg-white p-5 shadow-sm md:w-[calc((100%-2.5rem)/3)] ${
                i === 0 ? "border-[#FFD166]" : "border-[#8DCCF1]/60"
              }`}
            >
              <div className="flex justify-between">
                <Shimmer className="h-6 w-24 rounded-md bg-[#FFD166]/35" />
                <Shimmer className="h-6 w-20 rounded-md bg-[#8DCCF1]/35" />
              </div>
              <Shimmer className="h-6 w-2/3" />
              <Shimmer className="h-3 w-1/2" />
              <div className="flex justify-between border-t border-slate-100 pt-3">
                <Shimmer className="h-3 w-28" />
                <Shimmer className="h-3 w-14" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Carousel Section Skeleton */}
      <section className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12">
        <Shimmer className="h-8 w-44 rounded-xl" />
        <Shimmer className="mt-3 h-4 w-80 max-w-full" />
        <div className="mt-8 flex gap-6 overflow-hidden">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-[82%] min-w-[240px] max-w-[420px] shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
            >
              <Shimmer className="aspect-[16/9] w-full rounded-none" />
              <div className="space-y-3 p-4 sm:p-5">
                <Shimmer className="h-4 w-4/5" />
                <Shimmer className="h-3 w-full" />
                <Shimmer className="h-9 w-full rounded-lg bg-[#2032B5]/15" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function AdminTableSkeleton() {
  return (
    <div className="page-shell">
      <div className="page-container space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
          <div className="space-y-2">
            <Shimmer className="h-7 w-56 rounded-xl" />
            <Shimmer className="h-4 w-72 max-w-full" />
          </div>
          <Shimmer className="h-10 w-40 rounded-xl bg-[#2032B5]/15" />
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Shimmer className="h-10 w-64 rounded-xl" />
            <Shimmer className="h-5 w-24 rounded-full" />
          </div>
          <div className="mt-5 space-y-3">
            {[1, 2, 3, 4, 5].map((row) => (
              <Shimmer key={row} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminLayoutSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F2F7FF]">
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:h-20 lg:px-12">
          <div className="flex items-center gap-3">
            <Shimmer className="h-10 w-10 rounded-xl" />
            <Shimmer className="h-5 w-44" />
          </div>
          <div className="hidden gap-6 lg:flex">
            {[1, 2, 3, 4].map((item) => (
              <Shimmer key={item} className="h-4 w-24" />
            ))}
          </div>
          <Shimmer className="h-9 w-20 rounded-lg" />
        </div>
      </header>
      <main className="flex-1">
        <AdminTableSkeleton />
      </main>
    </div>
  );
}

export function FormBuilderSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-[1120px] items-start gap-5 px-4 py-7 sm:px-6 lg:py-9">
      <div className="min-w-0 flex-1 space-y-5">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <Shimmer className="h-7 w-64 rounded-xl" />
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Shimmer className="h-11 w-full rounded-xl" />
            <Shimmer className="h-11 w-full rounded-xl" />
          </div>
        </div>
        {[1, 2].map((card) => (
          <div
            key={card}
            className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
          >
            <Shimmer className="h-5 w-48" />
            <Shimmer className="mt-4 h-12 w-full rounded-xl" />
          </div>
        ))}
      </div>
      <div className="hidden w-14 flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-2.5 shadow-sm sm:flex">
        {[1, 2, 3, 4].map((btn) => (
          <Shimmer key={btn} className="h-9 w-9 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function NavbarUserSkeleton() {
  return (
    <div className="flex items-center gap-2.5">
      <Shimmer className="hidden h-8 w-28 rounded-lg sm:block" />
      <Shimmer className="h-9 w-20 rounded-lg" />
    </div>
  );
}

export function AdminGroupsSkeleton() {
  return (
    <div className="space-y-6">
      {[1, 2].map((group) => (
        <div
          key={group}
          className="rounded-2xl border border-[#DFE6F1] bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <Shimmer className="h-7 w-12 rounded-lg bg-[#2032B5]/15" />
              <Shimmer className="h-5 w-52" />
            </div>
            <Shimmer className="h-8 w-32 rounded-lg" />
          </div>
          <div className="mt-4 space-y-3">
            {[1, 2, 3].map((cat) => (
              <div
                key={cat}
                className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3.5"
              >
                <Shimmer className="h-4 w-64 max-w-full" />
                <div className="flex items-center gap-3">
                  <Shimmer className="h-7 w-7 rounded-lg" />
                  <Shimmer className="h-8 w-24 rounded-lg bg-[#2032B5]/15" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function LombaGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((card) => (
        <div
          key={card}
          className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
        >
          <Shimmer className="aspect-[16/9] w-full rounded-none" />
          <div className="space-y-3 p-5">
            <Shimmer className="h-5 w-4/5" />
            <Shimmer className="h-3.5 w-1/2" />
            <div className="flex justify-between pt-2">
              <Shimmer className="h-8 w-20 rounded-lg" />
              <Shimmer className="h-8 w-20 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function FilesGridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((card) => (
        <div
          key={card}
          className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/40"
        >
          <Shimmer className="h-44 w-full rounded-none" />
          <div className="space-y-2.5 p-4">
            <Shimmer className="h-4 w-16 rounded" />
            <Shimmer className="h-3 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function InlineRowsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3 py-4">
      {Array.from({ length: rows }).map((_, i) => (
        <Shimmer key={i} className="h-11 w-full rounded-xl" />
      ))}
    </div>
  );
}
