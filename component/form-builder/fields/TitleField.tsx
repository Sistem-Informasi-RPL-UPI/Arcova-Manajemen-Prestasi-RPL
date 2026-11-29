
"use client";

import { fieldInputClass } from "../shared";

interface TitleFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export default function TitleField({
  value,
  onChange,
  placeholder = "Judul Input",
  disabled = false,
}: TitleFieldProps) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className={`${fieldInputClass} text-base font-semibold placeholder:font-semibold`}
    />
  );
}
