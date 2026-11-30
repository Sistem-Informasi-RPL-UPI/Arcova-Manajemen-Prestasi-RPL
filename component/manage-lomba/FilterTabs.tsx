
export type FilterType =
  | "semua"
  | "tayang"
  | "draft"
  | "segera"
  | "berakhir";

interface FilterTabsProps {
  activeFilter: FilterType;
  onChange: (filter: FilterType) => void;
  counts: Record<FilterType, number>;
}

const filters: { id: FilterType; label: string }[] = [
  { id: "semua", label: "Semua" },
  { id: "tayang", label: "Tayang di User" },
  { id: "draft", label: "Draft" },
  { id: "segera", label: "Segera Ditutup" },
  { id: "berakhir", label: "Tenggat Berakhir" },
];

export default function FilterTabs({
  activeFilter,
  onChange,
  counts,
}: FilterTabsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2.5">
      {filters.map((filter) => (
        <button
          key={filter.id}
          type="button"
          onClick={() => onChange(filter.id)}
          className={`rounded-full px-4 py-2 text-xs font-medium transition ${
            activeFilter === filter.id
              ? "bg-[#082A9F] text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          {filter.label}
          {filter.id === "semua" || filter.id === "draft"
            ? ` (${counts[filter.id]})`
            : ""}
        </button>
      ))}
    </div>
  );
}
