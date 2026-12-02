"use client";

import {
  CollapsedTitle,
  FieldHeader,
  FormFieldCard,
  StandardFooter,
} from "../shared";
import type { FieldCommonProps } from "../types";

interface TextFieldProps extends FieldCommonProps {
  /** teks petunjuk yang akan dilihat mahasiswa (cth. "Nama kegiatan ...") */
  placeholder: string;
  onPlaceholderChange: (value: string) => void;
}

const HINT = "Teks petunjuk untuk mahasiswa (cth. Hackaton)";

const previewClass =
  "w-full rounded-t-xl border-b border-dashed border-[#B9BAD8] bg-[#F2F3FF] px-4 py-3 text-sm italic text-[#454555] outline-none transition placeholder:italic placeholder:text-[#8B8EA3] focus:border-[#0101B7] focus:bg-[#EEF0FF]";

export default function TextField({
  placeholder,
  onPlaceholderChange,
  ...field
}: TextFieldProps) {
  const multiline = field.type === "paragraph";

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
      dragProps={field.dragProps}
      dragRef={field.dragRef}
      footer={<StandardFooter {...field} />}
    >
      {field.collapsed ? (
        <>
          <CollapsedTitle title={field.title} />
          <div
            className={`mt-4 rounded-xl bg-[#F2F3FF] px-4 py-3 text-sm italic text-[#8B8EA3] ${
              multiline ? "min-h-20" : ""
            }`}
          >
            {placeholder || HINT}
          </div>
        </>
      ) : (
        <>
          <FieldHeader {...field} />

          {multiline ? (
            <textarea
              value={placeholder}
              onChange={(e) => onPlaceholderChange(e.target.value)}
              placeholder={HINT}
              aria-label="Teks petunjuk"
              rows={3}
              className={`${previewClass} resize-y`}
            />
          ) : (
            <input
              type="text"
              value={placeholder}
              onChange={(e) => onPlaceholderChange(e.target.value)}
              placeholder={HINT}
              aria-label="Teks petunjuk"
              className={previewClass}
            />
          )}
        </>
      )}
    </FormFieldCard>
  );
}
