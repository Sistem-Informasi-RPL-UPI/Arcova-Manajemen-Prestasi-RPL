"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

import { FIELD_TYPES, FIELD_TYPE_MAP } from "../field-types";
import type { FieldType } from "../types";
import { cn } from "../utils";

interface FieldTypeSelectProps {
  value: FieldType;
  onChange: (type: FieldType) => void;
}

/**
 * Pemilih tipe field ala Google Form: mengganti tipe field yang sama
 * (judul & pengaturan lain tetap tersimpan). Dibuat custom agar ikon tampil.
 */
export default function FieldTypeSelect({
  value,
  onChange,
}: FieldTypeSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = FIELD_TYPE_MAP[value];
  const CurrentIcon = current.icon;

  useEffect(() => {
    if (!open) return;

    const onMouseDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative w-full shrink-0 sm:w-60">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 w-full items-center gap-3 rounded-xl bg-[#F2F7FF] px-4 text-sm text-[#1C2438] outline-none transition focus-visible:ring-2 focus-visible:ring-[#2032B5]/25"
      >
        <CurrentIcon className="size-5 shrink-0 text-[#2032B5]" aria-hidden="true" />
        <span className="flex-1 truncate text-left">{current.label}</span>
        <ChevronDown
          className={cn("size-4 shrink-0 text-[#6B6F85] transition", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="Tipe field"
          className="absolute right-0 z-30 mt-2 w-full overflow-hidden rounded-xl bg-white p-1 shadow-[0_8px_28px_rgba(20,20,90,0.16)] ring-1 ring-black/5"
        >
          {FIELD_TYPES.map(({ type, label, icon: Icon }) => (
            <li key={type} role="option" aria-selected={type === value}>
              <button
                type="button"
                onClick={() => {
                  onChange(type);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-[#1C2438] transition hover:bg-[#F2F7FF]",
                  type === value && "bg-[#F2F7FF] font-semibold"
                )}
              >
                <Icon className="size-5 shrink-0 text-[#2032B5]" aria-hidden="true" />
                <span className="flex-1">{label}</span>
                {type === value && (
                  <Check className="size-4 text-[#2032B5]" aria-hidden="true" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
