"use client";

import { CirclePlus, Eye, Save } from "lucide-react";
import { cn } from "../utils";

interface SideToolbarProps {
  onAdd: () => void;
  onSave: () => void;
  /** Status "Tampilkan di Tabel Manage User" pada pertanyaan yang sedang dipilih */
  showInManageTable: boolean;
  /** true saat belum ada pertanyaan yang dipilih */
  eyeDisabled: boolean;
  onToggleShowInManageTable: () => void;
  /** floating = di samping kartu (layar lebar), dock = bar bawah (layar sempit) */
  variant?: "floating" | "dock";
}

const buttonClass =
  "group relative flex size-11 items-center justify-center rounded-xl transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0101B7]";

export default function SideToolbar({
  onAdd,
  onSave,
  showInManageTable,
  eyeDisabled,
  onToggleShowInManageTable,
  variant = "floating",
}: SideToolbarProps) {
  const dock = variant === "dock";
  const eyeOn = showInManageTable && !eyeDisabled;

  const eyeLabel = eyeDisabled
    ? "Pilih pertanyaan terlebih dahulu"
    : showInManageTable
      ? "Tampil di Tabel Manage User. Klik untuk menyembunyikan"
      : "Tidak tampil di Tabel Manage User. Klik untuk menampilkan";

  return (
    <aside
      aria-label="Toolbar Form Builder"
      className={cn(
        "rounded-2xl border border-[#E6EAF3] bg-white/95",
        "shadow-[0_8px_30px_rgba(25,40,90,0.16)] backdrop-blur-md",
        dock
          ? "fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 p-2 lg:hidden"
          : "flex w-[58px] flex-col items-center gap-2 p-2.5"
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
        className={cn(
          "bg-[#E8ECF4]",
          dock ? "mx-1 h-7 w-px" : "my-1 h-px w-7"
        )}
      />

      {/* Tampilkan di Tabel Manage User (untuk pertanyaan yang dipilih) */}
      <button
        type="button"
        onClick={onToggleShowInManageTable}
        disabled={eyeDisabled}
        aria-pressed={eyeOn}
        title={eyeLabel}
        aria-label={eyeLabel}
        className={cn(
          buttonClass,
          eyeDisabled
            ? "cursor-not-allowed text-[#B8BFD0] opacity-60"
            : showInManageTable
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