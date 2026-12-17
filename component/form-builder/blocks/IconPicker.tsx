
"use client";

import { createElement, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

import {
  CATEGORY_ICONS,
  getCategoryIcon,
} from "@/lib/category-icons";
import { cn } from "../utils";

interface IconPickerProps {
  /** kunci ikon (mis. "trophy"), atau null = ikon bawaan */
  value: string | null;
  onChange: (key: string | null) => void;
}

/**
 * Tombol pemilih ikon kategori. Klik untuk membuka daftar ikon,
 * klik ikon untuk memilih. Esc atau klik di luar untuk menutup.
 */
export default function IconPicker({ value, onChange }: IconPickerProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const currentIcon = createElement(getCategoryIcon(value), {
    className: "size-6",
    "aria-hidden": true,
  });

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Pilih ikon kategori"
        title="Pilih ikon kategori"
        className={cn(
          "flex h-full min-h-[54px] items-center gap-1.5 rounded-xl border px-3.5 transition",
          "border-[#E1E7F2] bg-[#F8FAFF] text-[#0101B7]",
          "hover:border-[#C9D3EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0101B7]",
          open && "border-[#AEBBFF] bg-white ring-4 ring-[#0101B7]/[0.07]"
        )}
      >
        {currentIcon}

        <ChevronDown
          className={cn(
            "size-4 text-[#8993AE] transition",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Daftar ikon kategori"
          className="absolute left-0 top-full z-50 mt-2 w-[19.5rem] rounded-2xl border border-[#E5EAF5] bg-white p-3 shadow-[0_12px_36px_rgba(25,40,90,0.18)]"
        >
          <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8993AE]">
            Pilih ikon
          </p>

          <div className="grid max-h-64 grid-cols-6 gap-1.5 overflow-y-auto pr-1">
            {CATEGORY_ICONS.map(({ key, label, icon: Icon }) => {
              const selected = key === value;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    onChange(key);
                    setOpen(false);
                  }}
                  title={label}
                  aria-label={label}
                  aria-pressed={selected}
                  className={cn(
                    "flex size-10 items-center justify-center rounded-lg transition",
                    selected
                      ? "bg-[#0101B7] text-white"
                      : "text-[#56617B] hover:bg-[#EEF0FF] hover:text-[#0101B7]"
                  )}
                >
                  {createElement(Icon, {
                    className: "size-5",
                    "aria-hidden": true,
                  })}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              onChange(null);
              setOpen(false);
            }}
            className="mt-3 w-full rounded-lg px-3 py-2 text-xs font-semibold text-[#56617B] transition hover:bg-[#F1F5FF] hover:text-[#0101B7]"
          >
            Pakai ikon bawaan
          </button>
        </div>
      )}
    </div>
  );
}
