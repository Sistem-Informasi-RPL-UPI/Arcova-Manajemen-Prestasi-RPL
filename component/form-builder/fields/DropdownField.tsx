
"use client";

import {
  FieldFooter,
  FieldSelect,
  FormFieldCard,
  AddButton,
} from "../shared";

import TitleField from "./TitleField";

import type { FieldOption } from "../types";

interface DropdownFieldProps {
  title: string;
  onTitleChange: (value: string) => void;
  options: FieldOption[];
  onOptionsChange: (options: FieldOption[]) => void;
  showPoints?: boolean;
  accent?: boolean;
  showInManageTable?: boolean;
  onShowInManageTableChange?: (value: boolean) => void;
  onAddLogic?: () => void;
  onDelete?: () => void;
}

export default function DropdownField({
  title,
  onTitleChange,
  options,
  onOptionsChange,
  showPoints = false,
  accent = false,
  showInManageTable = false,
  onShowInManageTableChange,
  onAddLogic,
  onDelete,
}: DropdownFieldProps) {
  const addOption = () => {
    onOptionsChange([
      ...options,
      {
        id: crypto.randomUUID(),
        label: `Pilihan ${options.length + 1}`,
        points: 0,
      },
    ]);
  };

  const updateOption = (
    id: string,
    value: Partial<FieldOption>
  ) => {
    onOptionsChange(
      options.map((option) =>
        option.id === id
          ? { ...option, ...value }
          : option
      )
    );
  };

  const removeOption = (id: string) => {
    onOptionsChange(
      options.filter((option) => option.id !== id)
    );
  };

  return (
    <FormFieldCard
      accent={accent}
      footer={
        <FieldFooter
          showInManageTable={showInManageTable}
          onShowInManageTableChange={onShowInManageTableChange}
          onAddLogic={onAddLogic}
          onDelete={onDelete}
        />
      }
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <TitleField
            value={title}
            onChange={onTitleChange}
          />
        </div>

        <FieldSelect value="dropdown">
          <option value="dropdown">Dropdown</option>
        </FieldSelect>
      </div>

      <div className="space-y-2">
        {options.map((option) => (
          <div
            key={option.id}
            className="flex flex-wrap items-center gap-2 rounded-lg bg-[#F7F9FF] px-3 py-2"
          >
            <span className="text-[#AAB4C5]">⠿</span>

            <input
              type="text"
              value={option.label}
              onChange={(e) =>
                updateOption(option.id, {
                  label: e.target.value,
                })
              }
              className="min-w-0 flex-1 bg-transparent text-sm text-[#17213A] outline-none placeholder:text-[#7D8799]"
            />

            {showPoints && (
              <div className="flex items-center gap-2 rounded-md bg-white px-2 py-1 text-xs">
                <span className="text-[#176B9B]">
                  POIN:
                </span>

                <input
                  type="number"
                  min="0"
                  value={option.points ?? 0}
                  onChange={(e) =>
                    updateOption(option.id, {
                      points: Number(e.target.value),
                    })
                  }
                  className="w-12 bg-transparent text-center font-bold text-[#0101B7] outline-none"
                />

                <span className="text-[#626579]">
                  Pts
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => removeOption(option.id)}
              className="px-1 text-[#68748A] hover:text-red-600"
              aria-label="Hapus opsi"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div className="mt-3">
        <AddButton onClick={addOption}>
          Tambah Opsi Pilihan
        </AddButton>
      </div>
    </FormFieldCard>
  );
}
