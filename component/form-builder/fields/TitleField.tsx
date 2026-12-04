"use client";

import { cn } from "../utils";

interface TitleFieldProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  placeholder?: string;
  disabled?: boolean;
}

/**
 * Judul input. Sesuai Figma: saat kosong tampil sebagai kotak abu dengan
 * placeholder "Judul Input"; saat terisi tampil sebagai teks judul biasa
 * (kotak muncul lagi ketika di-hover / difokus).
 */
export default function TitleField({
  value,
  onChange,
  id,
  placeholder = "Judul Input",
  disabled = false,
}: TitleFieldProps) {
  return (
    <input
      id={id}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      aria-label="Judul input"
      className={cn(
        "h-11 w-full rounded-xl px-4 text-[22px] font-semibold leading-none text-[#131B2E] outline-none transition placeholder:text-[#ACADB1]",
        "focus:bg-[#F8F8FF] focus:ring-2 focus:ring-[#0101B7]/15",
        value ? "bg-transparent hover:bg-[#F8F8FF]" : "bg-[#F8F8FF]"
      )}
    />
  );
}
