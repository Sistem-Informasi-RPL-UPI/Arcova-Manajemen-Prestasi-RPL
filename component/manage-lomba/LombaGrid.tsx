
import LombaCard from "./LombaCard";
import type { Lomba } from "@/Data/admin-lomba/lombaData";

interface LombaGridProps {
  data: Lomba[];
  onEdit: (lomba: Lomba) => void;
  onDelete: (lomba: Lomba) => void;
  onToggle: (id: string) => void;
}

export default function LombaGrid({
  data,
  onEdit,
  onDelete,
  onToggle,
}: LombaGridProps) {
  if (data.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
        <p className="text-sm font-semibold text-slate-600">
          Tidak ada informasi lomba.
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Data lomba pada kategori ini belum tersedia.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {data.map((lomba) => (
        <LombaCard
          key={lomba.id}
          lomba={lomba}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggle={onToggle}
        />
      ))}
    </div>
  );
}
