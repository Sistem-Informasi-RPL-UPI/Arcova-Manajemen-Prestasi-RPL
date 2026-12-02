"use client";

import { CirclePlus, Eye, Save } from "lucide-react";
import { cn } from "../utils";

interface SideToolbarProps {
  onAdd: () => void;
  compact: boolean;
  onToggleCompact: () => void;
  onSave: () => void;
}

const buttonClass =
  "group relative flex size-11 items-center justify-center rounded-xl transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0101B7]";

export default function SideToolbar({
  onAdd,
  compact,
  onToggleCompact,
  onSave,
}: SideToolbarProps) {
  return (
    <aside
      aria-label="Toolbar Form Builder"
      className={cn(
        "fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1",
        "rounded-2xl border border-[#E6EAF3] bg-white/95 p-2",
        "shadow-[0_8px_30px_rgba(25,40,90,0.16)] backdrop-blur-md",
        "lg:sticky lg:top-28 lg:ml-1 lg:translate-x-0",
        "lg:w-[58px] lg:shrink-0 lg:flex-col lg:gap-2 lg:p-2.5"
      )}
    >
      {/* Tambah pertanyaan */}
      <button
        type="button"
        onClick={onAdd}
        title="Tambah pertanyaan"
        aria-label="Tambah pertanyaan"
        className={cn(
          buttonClass,
          "bg-[#EEF0FF] text-[#0101B7] hover:bg-[#E0E5FF]"
        )}
      >
        <CirclePlus className="size-[22px]" aria-hidden="true" />
      </button>

      <span
        aria-hidden="true"
        className="mx-1 h-7 w-px bg-[#E8ECF4] lg:mx-0 lg:my-1 lg:h-px lg:w-7"
      />

      {/* Collapse / preview */}
      <button
        type="button"
        onClick={onToggleCompact}
        aria-pressed={compact}
        title={compact ? "Tampilkan semua pertanyaan" : "Ringkas pertanyaan"}
        aria-label={
          compact
            ? "Tampilkan semua pertanyaan"
            : "Ringkas pertanyaan"
        }
        className={cn(
          buttonClass,
          compact
            ? "bg-[#E8F5FF] text-[#0875A5]"
            : "text-[#64708A] hover:bg-[#F1F6FC] hover:text-[#0875A5]"
        )}
      >
        <Eye className="size-[21px]" aria-hidden="true" />
      </button>

      {/* Simpan */}
      <button
        type="button"
        onClick={onSave}
        title="Simpan form"
        aria-label="Simpan form"
        className={cn(
          buttonClass,
          "bg-[#0101B7] text-white shadow-sm hover:bg-[#08088F] hover:shadow-md"
        )}
      >
        <Save className="size-[20px]" aria-hidden="true" />
      </button>
    </aside>
  );
}
