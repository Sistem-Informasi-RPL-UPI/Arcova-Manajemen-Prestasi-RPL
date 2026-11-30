"use client";

import { useState } from "react";
import { X } from "lucide-react";

import {
  AddButton,
  CollapsedTitle,
  FieldHeader,
  FormFieldCard,
  GripButton,
  StandardFooter,
  numberInputReset,
} from "../shared";
import type { FieldCommonProps, FieldOption } from "../types";
import { uid } from "../utils";

interface DropdownFieldProps extends FieldCommonProps {
  options: FieldOption[];
  onOptionsChange: (options: FieldOption[]) => void;
  /** true jika metode kalkulasi = Rata-rata Poin Indikator */
  showPoints?: boolean;
}

function PointsChip({
  value,
  onChange,
}: {
  value: number;
  onChange?: (value: number) => void;
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-1.5">
      <span className="text-[11px] font-bold tracking-wide text-[#1C6586]">
        POIN:
      </span>

      {onChange ? (
        <input
          type="number"
          min={0}
          value={value}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
          aria-label="Poin opsi"
          className={`w-12 rounded-md bg-[#F2F3FF] py-1 text-center text-sm font-bold text-[#0101B7] outline-none focus:ring-2 focus:ring-[#0101B7]/20 ${numberInputReset}`}
        />
      ) : (
        <span className="min-w-12 rounded-md bg-[#F2F3FF] px-2 py-1 text-center text-sm font-bold text-[#0101B7]">
          {value}
        </span>
      )}

      <span className="text-xs text-[#3A3F55]">Pts</span>
    </div>
  );
}

export default function DropdownField({
  options,
  onOptionsChange,
  showPoints = false,
  ...field
}: DropdownFieldProps) {
  const [focusId, setFocusId] = useState<string | null>(null);

  const addOption = () => {
    const id = uid();
    setFocusId(id);
    onOptionsChange([...options, { id, label: "", points: 0 }]);
  };

  const updateOption = (id: string, value: Partial<FieldOption>) =>
    onOptionsChange(options.map((o) => (o.id === id ? { ...o, ...value } : o)));

  const removeOption = (id: string) =>
    onOptionsChange(options.filter((o) => o.id !== id));

  const moveOption = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= options.length) return;
    const next = [...options];
    [next[index], next[target]] = [next[target], next[index]];
    onOptionsChange(next);
  };

  return (
    <FormFieldCard
      id={field.id}
      active={field.active}
      collapsed={field.collapsed}
      onActivate={field.onActivate}
      logicLabel={field.logicLabel}
      onRemoveLogic={field.onRemoveLogic}
      onMoveUp={field.onMoveUp}
      onMoveDown={field.onMoveDown}
      footer={<StandardFooter {...field} />}
    >
      {field.collapsed ? (
        <>
          <CollapsedTitle title={field.title} />

          {options.length > 0 && (
            <ul className="mt-4 space-y-2">
              {options.map((option) => (
                <li
                  key={option.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#FAFAFF] px-4 py-3"
                >
                  <span className="text-[15px] text-[#1C2438]">
                    {option.label || "Opsi tanpa label"}
                  </span>
                  {showPoints && <PointsChip value={option.points ?? 0} />}
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <>
          <FieldHeader {...field} />

          {options.length > 0 && (
            <ul className="space-y-2">
              {options.map((option, index) => (
                <li
                  key={option.id}
                  className="flex items-center gap-3 rounded-xl bg-[#FAFAFF] py-2 pl-3 pr-4"
                >
                  <GripButton
                    label={`Geser opsi ${option.label || index + 1}`}
                    onMoveUp={() => moveOption(index, -1)}
                    onMoveDown={() => moveOption(index, 1)}
                  />

                  <input
                    type="text"
                    value={option.label}
                    autoFocus={option.id === focusId}
                    onChange={(e) => updateOption(option.id, { label: e.target.value })}
                    placeholder={`Pilihan ${index + 1}`}
                    aria-label={`Label opsi ${index + 1}`}
                    className="min-w-0 flex-1 bg-transparent px-2 py-1.5 text-[15px] text-[#1C2438] outline-none placeholder:text-[#ACADB1]"
                  />

                  {showPoints && (
                    <PointsChip
                      value={option.points ?? 0}
                      onChange={(points) => updateOption(option.id, { points })}
                    />
                  )}

                  <button
                    type="button"
                    onClick={() => removeOption(option.id)}
                    aria-label={`Hapus opsi ${option.label || index + 1}`}
                    className="rounded p-0.5 text-[#6B6F85] transition hover:text-red-600"
                  >
                    <X className="size-[18px]" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className={options.length > 0 ? "mt-3" : ""}>
            <AddButton onClick={addOption}>Tambah Opsi Pilihan</AddButton>
          </div>
        </>
      )}
    </FormFieldCard>
  );
}
