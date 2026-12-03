"use client";

import { useState, type ChangeEvent } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputFieldProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  error?: string;
  required?: boolean;
}

export default function InputField({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  required = false,
}: InputFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-[13.5px] font-semibold text-[#111827]"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          name={id}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className={`w-full rounded-[10px] border bg-white px-4 py-3 text-[15px] text-slate-900 placeholder:text-[#94A3B8] transition-all focus:outline-none focus:ring-2 ${
            isPassword ? "pr-12" : ""
          } ${
            error
              ? "border-red-500 focus:border-red-500 focus:ring-red-500/15"
              : "border-[#CBD5E1] focus:border-[#0000B8] focus:ring-[#0000B8]/15"
          }`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={
              showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"
            }
            className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-[#475569] hover:text-slate-800 focus:outline-none"
          >
            {showPassword ? (
              <EyeOff className="h-[20px] w-[20px]" strokeWidth={1.75} />
            ) : (
              <Eye className="h-[20px] w-[20px]" strokeWidth={1.75} />
            )}
          </button>
        )}
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
