"use client";

import { Check, Loader2, X } from "lucide-react";

interface InlineAddFormProps {
  /** Teks penanda di kiri (opsional). */
  label?: string;
  variant: "group" | "category";
  value: string;
  placeholder: string;
  isSaving?: boolean;
  onChange: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
}

/** Baris isian bergaris putus untuk menambah group baru atau kategori baru. */
export default function InlineAddForm({
  label = "",
  variant,
  value,
  placeholder,
  isSaving = false,
  onChange,
  onSave,
  onCancel,
}: InlineAddFormProps) {
  const isGroup = variant === "group";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
      className={`flex flex-col justify-between gap-4 rounded-xl border border-dashed border-[#3B82F6] bg-white py-4 sm:flex-row sm:items-center ${
        isGroup ? "px-5 py-5 md:px-6" : "px-4"
      }`}
    >
      <div className={`flex min-w-0 flex-1 items-center ${isGroup ? "gap-3" : "gap-2"}`}>
        {label.trim() &&
          (isGroup ? (
            <span className="shrink-0 rounded-lg bg-[#2032B5] px-3 py-1 text-xs font-extrabold tracking-wider text-white">
              {label}
            </span>
          ) : (
            <span className="shrink-0 text-xs font-bold tracking-wider text-[#9AABC4]">{label}</span>
          ))}

        <input
          autoFocus
          type="text"
          value={value}
          disabled={isSaving}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`h-9 min-w-0 flex-1 border-b-2 border-[#2032B5] bg-transparent px-1 text-sm text-[#1E293B] outline-none placeholder:font-normal placeholder:text-[#A0AEC0] disabled:opacity-60 ${
            isGroup ? "font-semibold" : "font-bold"
          }`}
          required
        />
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2032B5] px-4 text-xs font-bold text-white transition hover:bg-[#182696] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
          {isSaving ? "Menyimpan..." : "Simpan"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          title="Batal"
          className="rounded-lg p-2 text-[#94A3B8] transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X size={18} />
        </button>
      </div>
    </form>
  );
}
