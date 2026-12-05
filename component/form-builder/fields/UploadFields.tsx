"use client";

import { useEffect, useRef, useState } from "react";
import { CloudUpload, FileText, X } from "lucide-react";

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

interface Preview {
  url: string;
  name: string;
  size: number;
  kind: "image" | "pdf" | "other";
}

function kindOf(file: File): Preview["kind"] {
  if (file.type.startsWith("image/")) return "image";
  if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
    return "pdf";
  }
  return "other";
}

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function normalizeExt(ext: string) {
  const e = ext.toLowerCase().replace(/^\./, "");
  return e === "jpeg" ? "jpg" : e;
}

export default function UploadField({
  acceptedFormats,
  maxSizeMb,
  ...field
}: UploadFieldProps) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [notes, setNotes] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const urlRef = useRef<string | null>(null);

  // Bersihkan URL sementara saat komponen dilepas
  useEffect(() => {
    return () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  const clearPreview = () => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    setPreview(null);
    setNotes([]);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Peringatan lunak: pratinjau tetap tampil
    const warnings: string[] = [];
    const ext = normalizeExt(file.name.split(".").pop() ?? "");
    const allowed = acceptedFormats.map(normalizeExt);
    if (allowed.length > 0 && !allowed.includes(ext)) {
      warnings.push(
        `Format .${ext} tidak termasuk yang diizinkan (${acceptedFormats.join(", ")}).`
      );
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      warnings.push(
        `Ukuran ${formatSize(file.size)} melebihi batas ${maxSizeMb} MB.`
      );
    }

    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const url = URL.createObjectURL(file);
    urlRef.current = url;

    setNotes(warnings);
    setPreview({ url, name: file.name, size: file.size, kind: kindOf(file) });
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

          {/* Pratinjau berkas (sementara, tidak disimpan) */}
          <div className="mt-4 rounded-xl bg-[#F8F8FF] p-4">
            <input
              ref={inputRef}
              type="file"
              accept="image/*,application/pdf"
              onChange={handleFile}
              className="hidden"
              aria-label="Pilih berkas untuk pratinjau"
            />

            {!preview ? (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F2F3FF] px-4 py-2.5 text-sm font-semibold text-[#14143F] transition hover:bg-[#E4E4FF]"
                >
                  <CloudUpload className="size-5 text-[#0101B7]" aria-hidden="true" />
                  Pilih berkas
                </button>
                <span className="text-xs text-[#8B8EA3]">
                  Hanya pratinjau tampilan, berkas tidak disimpan.
                </span>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2 text-sm text-[#1C2438]">
                    <FileText className="size-4 shrink-0 text-[#0101B7]" aria-hidden="true" />
                    <span className="truncate font-semibold">{preview.name}</span>
                    <span className="shrink-0 text-xs text-[#8B8EA3]">
                      {formatSize(preview.size)}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => inputRef.current?.click()}
                      className="rounded-lg px-3 py-1.5 text-xs font-bold text-[#0101B7] transition hover:bg-[#E4E4FF]"
                    >
                      Ganti
                    </button>
                    <button
                      type="button"
                      onClick={clearPreview}
                      title="Hapus pratinjau"
                      aria-label="Hapus pratinjau"
                      className="rounded p-1.5 text-[#9AA0B8] transition hover:bg-red-50 hover:text-red-500"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {preview.kind === "image" && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={preview.url}
                    alt={`Pratinjau ${preview.name}`}
                    className="max-h-72 w-auto max-w-full rounded-lg border border-[#ECECF8] bg-white object-contain"
                  />
                )}

                {preview.kind === "pdf" && (
                  <iframe
                    src={preview.url}
                    title={`Pratinjau ${preview.name}`}
                    className="h-80 w-full rounded-lg border border-[#ECECF8] bg-white"
                  />
                )}

                {preview.kind === "other" && (
                  <p className="text-xs text-[#8B8EA3]">
                    Pratinjau tidak tersedia untuk jenis berkas ini.
                  </p>
                )}

                {notes.map((note) => (
                  <p key={note} className="text-xs font-semibold text-amber-600">
                    {note}
                  </p>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </FormFieldCard>
  );
}