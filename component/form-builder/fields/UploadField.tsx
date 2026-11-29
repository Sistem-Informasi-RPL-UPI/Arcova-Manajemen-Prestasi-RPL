
"use client";

import { useRef, useState } from "react";

import {
  FieldFooter,
  FieldSelect,
  FormFieldCard,
} from "../shared";

import TitleField from "./TitleField";

interface UploadFieldProps {
  title: string;
  onTitleChange: (value: string) => void;
  acceptedFormats?: string[];
  maxSizeMb?: number;
  onFilesChange?: (files: File[]) => void;
  showInManageTable?: boolean;
  onShowInManageTableChange?: (value: boolean) => void;
  onDelete?: () => void;
}

export default function UploadField({
  title,
  onTitleChange,
  acceptedFormats = ["PDF"],
  maxSizeMb = 1,
  onFilesChange,
  showInManageTable = false,
  onShowInManageTableChange,
  onDelete,
}: UploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [selectedFiles, setSelectedFiles] =
    useState<string[]>([]);

  const [error, setError] = useState("");

  const accept = acceptedFormats
    .map((format) => `.${format.toLowerCase()}`)
    .join(",");

  const handleFiles = (list: FileList | null) => {
    if (!list) return;

    const files = Array.from(list);
    const validFiles: File[] = [];

    for (const file of files) {
      const extension = file.name
        .split(".")
        .pop()
        ?.toLowerCase();

      const validFormat = acceptedFormats.some(
        (format) =>
          format.toLowerCase() === extension
      );

      const validSize =
        file.size <= maxSizeMb * 1024 * 1024;

      if (!validFormat) {
        setError(
          `${file.name}: Format file tidak diizinkan.`
        );
        return;
      }

      if (!validSize) {
        setError(
          `${file.name}: Ukuran file melebihi ${maxSizeMb} MB.`
        );
        return;
      }

      validFiles.push(file);
    }

    setError("");
    setSelectedFiles(
      validFiles.map((file) => file.name)
    );

    onFilesChange?.(validFiles);
  };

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

        <FieldSelect value="upload">
          <option value="upload">
            Upload Berkas / File
          </option>
        </FieldSelect>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs text-[#626579]">
        <span>Format yang diizinkan:</span>

        {acceptedFormats.map((format) => (
          <span
            key={format}
            className="rounded bg-[#E8F0FF] px-2 py-1 font-bold text-[#0101B7]"
          >
            {format}
          </span>
        ))}

        <span>•</span>

        <span>
          Batas Maksimal: {maxSizeMb} MB / Berkas
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <div className="mt-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="rounded-lg border border-dashed border-[#B8C7E5] bg-[#F7F9FF] px-4 py-2 text-xs font-semibold text-[#0101B7] hover:bg-[#EAF2FF]"
        >
          + Pilih Berkas
        </button>
      </div>

      {selectedFiles.length > 0 && (
        <div className="mt-3 space-y-1">
          {selectedFiles.map((name) => (
            <p
              key={name}
              className="text-xs text-[#30364B]"
            >
              📄 {name}
            </p>
          ))}
        </div>
      )}

      {error && (
        <p className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}
    </FormFieldCard>
  );
}