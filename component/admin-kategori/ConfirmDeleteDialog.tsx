"use client";

import { Loader2, Trash2 } from "lucide-react";
import type { DeleteTarget } from "./types";

interface ConfirmDeleteDialogProps {
  target: DeleteTarget;
  isDeleting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Pop up konfirmasi hapus group atau kategori. */
export default function ConfirmDeleteDialog({
  target,
  isDeleting = false,
  onCancel,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#101A35]/40 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (!isDeleting && e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
            <Trash2 size={25} className="text-red-500" />
          </div>
          <h3 className="text-lg font-extrabold text-[#1E293B]">
            {target.type === "group"
              ? "Hapus Group?"
              : target.type === "clear_achievements"
                ? "Kosongkan Data Prestasi?"
                : "Hapus Kategori?"}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#718096]">
            {target.type === "clear_achievements" ? (
              <>
                Apakah kamu yakin ingin menghapus seluruh{" "}
                <span className="font-bold text-[#334155]">
                  {target.count ?? 0} data prestasi
                </span>{" "}
                pada kategori <span className="font-bold text-[#334155]">{target.name}</span>? Total prestasi dan poin
                mahasiswa terkait akan disesuaikan. Tindakan ini tidak dapat dibatalkan.
              </>
            ) : (
              <>
                Apakah kamu yakin ingin menghapus <span className="font-bold text-[#334155]">{target.name}</span>?
                {target.type === "group" && " Seluruh kategori di dalam group ini juga akan terhapus."} Tindakan ini
                tidak dapat dibatalkan.
              </>
            )}
          </p>
        </div>

        <div className="mt-7 flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="flex-1 rounded-xl border border-[#DCE4EF] px-4 py-2.5 text-sm font-semibold text-[#64748B] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting && <Loader2 size={16} className="animate-spin" />}
            {isDeleting
              ? "Memproses..."
              : target.type === "clear_achievements"
                ? "Ya, Kosongkan"
                : "Ya, Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}
