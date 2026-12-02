"use client";

import { useEffect, useState } from "react";
import { CircleCheck, Info } from "lucide-react";

import { SelectBox } from "../shared";
import type { FieldLogic } from "../types";

export interface LogicSource {
  id: string;
  label: string;
  options: { id: string; label: string }[];
}

interface LogicModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (logic: FieldLogic) => void;
  /** field dropdown yang boleh jadi sumber (sebelum field target) */
  sources: LogicSource[];
  /** logika yang sudah ada (mode ubah) */
  initial?: FieldLogic | null;
}

export default function LogicModal(props: LogicModalProps) {
  // Dialog dipasang ulang tiap dibuka, jadi state awalnya selalu segar.
  if (!props.open) return null;
  return <LogicDialog {...props} />;
}

function LogicDialog({ onClose, onSave, sources, initial }: LogicModalProps) {
  const initialSource =
    sources.find((s) => s.id === initial?.sourceFieldId) ?? sources[0];

  const [sourceId, setSourceId] = useState(initialSource?.id ?? "");
  const [optionId, setOptionId] = useState(
    initialSource?.options.find((o) => o.id === initial?.optionId)?.id ??
      initialSource?.options[0]?.id ??
      ""
  );

  const source = sources.find((s) => s.id === sourceId);

  const changeSource = (id: string) => {
    setSourceId(id);
    setOptionId(sources.find((s) => s.id === id)?.options[0]?.id ?? "");
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const canSave = !!source && !!optionId;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4 py-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="logic-modal-title"
        className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <header className="flex items-center justify-between bg-[#EFF4FC] px-8 py-6">
          <h2 id="logic-modal-title" className="text-[22px] font-bold text-[#131B2E]">
            Tambah Logika
          </h2>

          <span
            className="text-[#53566A]"
            title="Field ini hanya tampil jika nilai Sumber Input sama dengan Nilai Target."
          >
            <Info className="size-6" aria-hidden="true" />
            <span className="sr-only">
              Field ini hanya tampil jika nilai Sumber Input sama dengan Nilai Target.
            </span>
          </span>
        </header>

        <div className="space-y-5 px-8 py-7">
          {sources.length === 0 ? (
            <p className="rounded-xl bg-[#F8F8FF] px-4 py-5 text-sm text-[#454555]">
              Belum ada field Dropdown di atas field ini yang bisa dijadikan sumber
              logika. Tambahkan field Dropdown (beserta opsinya) terlebih dahulu.
            </p>
          ) : (
            <>
              <div>
                <label
                  htmlFor="logic-source"
                  className="mb-2 block text-sm font-medium text-[#252A38]"
                >
                  Sumber Input
                </label>
                <SelectBox
                  id="logic-source"
                  caret="chevron"
                  value={sourceId}
                  onChange={changeSource}
                  className="[&_select]:h-12 [&_select]:bg-[#EFF4FC]"
                >
                  {sources.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </SelectBox>
              </div>

              <div>
                <label
                  htmlFor="logic-target"
                  className="mb-2 block text-sm font-medium text-[#252A38]"
                >
                  Nilai Target
                </label>
                <SelectBox
                  id="logic-target"
                  caret="chevron"
                  value={optionId}
                  onChange={setOptionId}
                  className="[&_select]:h-12 [&_select]:bg-[#EFF4FC]"
                >
                  {source?.options.length === 0 && (
                    <option value="">(Field sumber belum punya opsi)</option>
                  )}
                  {source?.options.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label || "Opsi tanpa label"}
                    </option>
                  ))}
                </SelectBox>
              </div>
            </>
          )}
        </div>

        <footer className="flex items-center justify-between gap-3 bg-[#EFF4FC] px-8 py-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#E9EEF6] px-6 py-3 text-sm font-semibold text-[#252A38] transition hover:bg-[#DDE3F1]"
          >
            Batal
          </button>

          <button
            type="button"
            disabled={!canSave}
            onClick={() => onSave({ sourceFieldId: sourceId, optionId })}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0101B7] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0B0B8C] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CircleCheck className="size-5" aria-hidden="true" />
            Simpan Logika
          </button>
        </footer>
      </section>
    </div>
  );
}
