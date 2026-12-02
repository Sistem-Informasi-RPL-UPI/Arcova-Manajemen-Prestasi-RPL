"use client";

import { CloudUpload } from "lucide-react";

import {
  CollapsedTitle,
  FieldHeader,
  FormFieldCard,
  StandardFooter,
} from "../shared";
import type { FieldCommonProps } from "../types";

interface UploadFieldProps extends FieldCommonProps {
  acceptedFormats: string[];
  maxSizeMb: number;
}

export default function UploadField({
  acceptedFormats,
  maxSizeMb,
  ...field
}: UploadFieldProps) {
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
        <div className="flex items-center justify-between gap-4">
          <CollapsedTitle title={field.title} />

          {/* Pratinjau tombol yang akan dilihat mahasiswa */}
          <span className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#F2F3FF] px-4 py-2.5 text-sm font-semibold text-[#14143F]">
            <CloudUpload className="size-5 text-[#0101B7]" aria-hidden="true" />
            Upload Berkas / File
          </span>
        </div>
      ) : (
        <>
          <FieldHeader {...field} />

          <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#6B6F85]">
            <span>Format yang diizinkan:</span>

            {acceptedFormats.map((format) => (
              <span
                key={format}
                className="rounded-md bg-[#E4E4FF] px-2 py-0.5 text-[11px] font-extrabold text-[#0101B7]"
              >
                {format}
              </span>
            ))}

            <span aria-hidden="true">•</span>
            <span>Batas Maksimal: {maxSizeMb} MB / Berkas</span>
          </div>
        </>
      )}
    </FormFieldCard>
  );
}
