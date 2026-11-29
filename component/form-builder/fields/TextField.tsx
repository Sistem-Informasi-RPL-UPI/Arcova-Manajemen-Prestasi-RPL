
"use client";

import {
  FieldFooter,
  FieldSelect,
  FormFieldCard,
} from "../shared";

import TitleField from "./TitleField";

interface TextFieldProps {
  title: string;
  onTitleChange: (value: string) => void;
  placeholder?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  multiline?: boolean;
  onMultilineChange?: (value: boolean) => void;
  showInManageTable?: boolean;
  onShowInManageTableChange?: (value: boolean) => void;
  onDelete?: () => void;
}

export default function TextField({
  title,
  onTitleChange,
  placeholder = "Masukkan jawaban",
  value = "",
  onValueChange,
  multiline = false,
  onMultilineChange,
  showInManageTable = false,
  onShowInManageTableChange,
  onDelete,
}: TextFieldProps) {
  return (
    <FormFieldCard
      footer={
        <FieldFooter
          showInManageTable={showInManageTable}
          onShowInManageTableChange={onShowInManageTableChange}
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

        <FieldSelect
          value={multiline ? "long" : "short"}
          onChange={(type) =>
            onMultilineChange?.(type === "long")
          }
        >
          <option value="short">Teks Singkat</option>
          <option value="long">Teks Panjang</option>
        </FieldSelect>
      </div>

      {multiline ? (
        <textarea
          value={value}
          onChange={(e) =>
            onValueChange?.(e.target.value)
          }
          placeholder={placeholder}
          rows={3}
          className="w-full resize-y rounded-lg border border-transparent bg-[#F2F7FF] px-4 py-3 text-sm text-[#17213A] placeholder:text-[#7D8799] outline-none focus:border-[#8DCCF1]"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) =>
            onValueChange?.(e.target.value)
          }
          placeholder={placeholder}
          className="w-full rounded-lg border border-transparent bg-[#F2F7FF] px-4 py-3 text-sm text-[#17213A] placeholder:text-[#7D8799] outline-none focus:border-[#8DCCF1]"
        />
      )}
    </FormFieldCard>
  );
}
