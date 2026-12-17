"use client";

import {
  Calculator,
  Check,
  Grid2X2,
  Layers3,
} from "lucide-react";

import { SelectBox } from "../shared";
import type { CalcMethod, GroupOption } from "../types";
import { cn } from "../utils";
import IconPicker from "./IconPicker";

interface CategoryHeaderCardProps {
  title: string;
  onTitleChange: (value: string) => void;
  icon: string | null;
  onIconChange: (icon: string | null) => void;
  groups: GroupOption[];
  groupId: string;
  onGroupChange: (id: string) => void;
  method: CalcMethod;
  onMethodChange: (method: CalcMethod) => void;
}

const METHODS = [
  {
    value: "average" as const,
    title: "Rata-rata Poin Indikator",
    description:
      "Poin dihitung dari rata-rata nilai indikator yang memiliki bobot poin.",
    icon: Calculator,
    tag: "Average",
  },
  {
    value: "matrix" as const,
    title: "Tabel Matriks",
    description:
      "Poin ditentukan berdasarkan perpotongan nilai baris dan kolom.",
    icon: Grid2X2,
    tag: "Matrix",
  },
];

export default function CategoryHeaderCard({
  title,
  onTitleChange,
  icon,
  onIconChange,
  groups,
  groupId,
  onGroupChange,
  method,
  onMethodChange,
}: CategoryHeaderCardProps) {
  return (
    <section className="rounded-2xl border border-[#E5EAF5] bg-white shadow-[0_4px_20px_rgba(30,50,100,0.055)]">
      {/* Accent */}
      <div className="h-1.5 rounded-t-2xl bg-gradient-to-r from-[#2032B5] via-[#3C69E8] to-[#8DCCF1]" />

      <div className="p-5 sm:p-7">
        {/* Heading */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#2032B5]">
            <Layers3 className="size-5" />
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8993AE]">
              Konfigurasi kategori
            </p>
            <h2 className="text-base font-bold text-[#17213A]">
              Informasi Form
            </h2>
          </div>
        </div>

        {/* Nama kategori + ikon */}
        <div className="mb-6">
          <label
            htmlFor="category-title"
            className="mb-2 block text-xs font-bold text-[#56617B]"
          >
            Nama Kategori <span className="text-red-500">*</span>
          </label>

          <div className="flex items-stretch gap-3">
            <IconPicker value={icon} onChange={onIconChange} />

            <input
              id="category-title"
              type="text"
              value={title}
              onChange={(event) => onTitleChange(event.target.value)}
              placeholder="Contoh: Program Kreativitas Mahasiswa (PKM)"
              className={cn(
                "w-full rounded-xl border border-[#E1E7F2] bg-[#F8FAFF]",
                "px-4 py-3.5 text-base font-semibold text-[#17213A]",
                "outline-none transition placeholder:font-normal placeholder:text-[#A6AEC0]",
                "hover:border-[#C9D3EB]",
                "focus:border-[#AEBBFF] focus:bg-white focus:ring-4 focus:ring-[#2032B5]/[0.07]"
              )}
            />
          </div>
        </div>

        {/* Kelompok induk */}
        <div className="mb-7">
          <label
            htmlFor="category-group"
            className="mb-2 block text-xs font-bold text-[#56617B]"
          >
            Kelompok Induk (Group Prestasi)
          </label>

          <SelectBox
            id="category-group"
            value={groupId}
            onChange={onGroupChange}
          >
            {groups.length === 0 && (
              <option value="">Belum ada kelompok tersedia</option>
            )}

            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.label}
              </option>
            ))}
          </SelectBox>
        </div>

        {/* Divider */}
        <div className="mb-6 h-px bg-[#EDF0F6]" />

        {/* Metode kalkulasi */}
        <div>
          <div className="mb-3">
            <p className="text-xs font-bold text-[#56617B]">
              Metode Kalkulasi Poin
              <span className="ml-1 text-red-500">*</span>
            </p>

            <p className="mt-1 text-xs text-[#929BB0]">
              Pilih metode perhitungan poin yang digunakan kategori ini.
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label="Metode kalkulasi poin"
            className="grid gap-3 md:grid-cols-2"
          >
            {METHODS.map((item) => {
              const selected = method === item.value;
              const Icon = item.icon;

              return (
                <button
                  key={item.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onMethodChange(item.value)}
                  className={cn(
                    "group relative flex min-h-[132px] items-start gap-3 rounded-2xl border p-4 text-left transition-all duration-200",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2032B5]",
                    selected
                      ? "border-[#AEBBFF] bg-[#F1F3FF] shadow-[0_4px_15px_rgba(1,1,183,0.07)]"
                      : "border-[#E5EAF4] bg-white hover:border-[#C7D0ED] hover:bg-[#FAFBFF]"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-xl transition",
                      selected
                        ? "bg-[#2032B5] text-white"
                        : "bg-[#EEF0FF] text-[#2032B5] group-hover:bg-[#E4E8FF]"
                    )}
                  >
                    <Icon className="size-5" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "mb-1 block text-sm font-bold",
                        selected ? "text-[#17213A]" : "text-[#48536B]"
                      )}
                    >
                      {item.title}
                    </span>

                    <span className="block text-xs leading-relaxed text-[#7C879E]">
                      {item.description}
                    </span>

                    <span
                      className={cn(
                        "mt-3 inline-flex rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wider",
                        selected
                          ? "bg-white text-[#2032B5]"
                          : "bg-[#F2F4F9] text-[#8993A8]"
                      )}
                    >
                      {item.tag}
                    </span>
                  </span>

                  <span
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full border transition",
                      selected
                        ? "border-[#2032B5] bg-[#2032B5] text-white"
                        : "border-[#CCD3E2] bg-white text-transparent"
                    )}
                  >
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}