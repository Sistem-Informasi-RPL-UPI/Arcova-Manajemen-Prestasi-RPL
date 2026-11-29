
"use client";

import { useEffect, useState } from "react";
import { GitBranch, Info, X } from "lucide-react";

import { ChevronIcon } from "../shared";

const DEFAULT_SOURCES = [
  "Kategori Peserta",
  "Tim Pemain",
  "Jenis Kegiatan",
];

const DEFAULT_TARGETS = [
  "Beregu / Tim",
  "Individual",
];

interface LogicModalProps {
  open: boolean;
  onClose: () => void;

  onSave: (logic: {
    sourceInput: string;
    targetValue: string;
  }) => void;

  sourceOptions?: string[];
  targetOptions?: string[];
}

export default function LogicModal({
  open,
  onClose,
  onSave,
  sourceOptions = DEFAULT_SOURCES,
  targetOptions = DEFAULT_TARGETS,
}: LogicModalProps) {
  const [sourceInput, setSourceInput] = useState(
    sourceOptions[0] ?? ""
  );

  const [targetValue, setTargetValue] = useState(
    targetOptions[0] ?? ""
  );

  useEffect(() => {
    if (!open) return;

    setSourceInput(sourceOptions[0] ?? "");
    setTargetValue(targetOptions[0] ?? "");
  }, [open, sourceOptions, targetOptions]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 px-4 py-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="logic-modal-title"
        className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white text-[#17213A] shadow-2xl"
      >
        <header className="flex items-center justify-between bg-[#F0F3FC] px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E3EAFE] text-[#0101B7]">
              <GitBranch size={20} />
            </span>

            <div>
              <h2
                id="logic-modal-title"
                className="text-xl font-bold text-[#17213A]"
              >
                Tambah Logika
              </h2>

              <p className="mt-1 text-xs text-[#68748A]">
                Atur kondisi untuk menampilkan pertanyaan.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-lg p-2 text-[#68748A] hover:bg-white hover:text-[#0101B7]"
          >
            <X size={20} />
          </button>
        </header>

        <div className="space-y-5 px-6 py-6">
          <div className="rounded-lg border border-[#B9DFF5] bg-[#EFF8FF] p-3 text-sm text-[#174A70]">
            <div className="flex gap-2">
              <Info size={18} className="shrink-0" />
              <p>
                Pertanyaan bersyarat akan ditampilkan hanya
                ketika mahasiswa memilih nilai target yang
                ditentukan.
              </p>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#30364B]">
              Sumber Input
            </label>

            <div className="relative">
              <select
                value={sourceInput}
                onChange={(e) =>
                  setSourceInput(e.target.value)
                }
                className="w-full appearance-none rounded-lg border border-[#E1E6F0] bg-[#F2F7FF] px-4 py-3 pr-10 text-sm text-[#17213A] outline-none focus:border-[#8DCCF1] focus:ring-2 focus:ring-[#0101B7]/10"
              >
                {sourceOptions.map((option) => (
                  <option
                    key={option}
                    value={option}
                    className="bg-white text-[#17213A]"
                  >
                    {option}
                  </option>
                ))}
              </select>

              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#68748A]">
                <ChevronIcon />
              </span>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#30364B]">
              Tampilkan jika jawaban
            </label>

            <div className="relative">
              <select
                value={targetValue}
                onChange={(e) =>
                  setTargetValue(e.target.value)
                }
                className="w-full appearance-none rounded-lg border border-[#E1E6F0] bg-[#F2F7FF] px-4 py-3 pr-10 text-sm text-[#17213A] outline-none focus:border-[#8DCCF1] focus:ring-2 focus:ring-[#0101B7]/10"
              >
                {targetOptions.map((option) => (
                  <option
                    key={option}
                    value={option}
                    className="bg-white text-[#17213A]"
                  >
                    {option}
                  </option>
                ))}
              </select>

              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#68748A]">
                <ChevronIcon />
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-[#F7F9FF] p-4">
            <p className="text-xs font-semibold text-[#68748A]">
              PRATINJAU KONDISI
            </p>

            <p className="mt-2 text-sm text-[#17213A]">
              Jika{" "}
              <strong>{sourceInput || "Sumber Input"}</strong>
              {" = "}
              <strong>{targetValue || "Nilai Target"}</strong>,
              maka pertanyaan bersyarat akan ditampilkan.
            </p>

            {targetValue.toLowerCase().includes("regu") ||
            targetValue.toLowerCase().includes("tim") ? (
              <div className="mt-3 rounded-lg border border-[#B9DFF5] bg-white p-3 text-sm text-[#174A70]">
                <strong>Card yang dibuat:</strong>
                <p className="mt-1">Data Anggota Tim</p>
                <p className="text-xs">
                  Kolom Nama Lengkap dan NIM
                </p>
              </div>
            ) : (
              <div className="mt-3 rounded-lg border border-[#DDE5F2] bg-white p-3 text-sm text-[#526078]">
                <strong>Card bersyarat:</strong>
                <p className="mt-1">
                  Data {targetValue || "Peserta"}
                </p>
              </div>
            )}
          </div>
        </div>

        <footer className="flex items-center justify-between gap-3 bg-[#F0F3FC] px-6 py-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#E7EBF5] px-5 py-3 text-sm font-medium text-[#30364B] hover:bg-[#DDE3F1]"
          >
            Batal
          </button>

          <button
            type="button"
            disabled={!sourceInput || !targetValue}
            onClick={() =>
              onSave({
                sourceInput,
                targetValue,
              })
            }
            className="rounded-lg bg-[#0101B7] px-5 py-3 text-sm font-semibold text-white hover:bg-[#090995] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Simpan Logika
          </button>
        </footer>
      </section>
    </div>
  );
}