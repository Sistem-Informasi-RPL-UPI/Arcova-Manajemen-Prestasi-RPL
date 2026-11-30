"use client";

import { useEffect, useRef, useState } from "react";

interface EditableTitleProps {
  value: string;
  /** Harus mengembalikan true kalau berhasil disimpan */
  onSave: (next: string) => Promise<boolean>;
  placeholder?: string;
  className?: string;
}

export default function EditableTitle({
  value,
  onSave,
  placeholder = "Nama kategori",
  className = "",
}: EditableTitleProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const cancelled = useRef(false);

  // Sinkronkan kalau nilai dari luar berubah
  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  // Langsung fokus dan blok teks saat mulai mengedit
  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  async function commit() {
    if (saving) return;

    const next = draft.trim();

    // Dibatalkan (Esc), kosong, atau tidak berubah: tutup tanpa simpan
    if (cancelled.current || !next || next === value) {
      cancelled.current = false;
      setDraft(value);
      setEditing(false);
      return;
    }

    setSaving(true);
    const ok = await onSave(next);
    setSaving(false);

    if (!ok) setDraft(value); // gagal: kembalikan nama lama
    setEditing(false);
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setEditing(true);
        }}
        title="Klik untuk mengubah nama"
        className={`text-left hover:underline hover:decoration-dotted ${className}`}
      >
        {value}
      </button>
    );
  }

  return (
    <input
      ref={inputRef}
      value={draft}
      disabled={saving}
      placeholder={placeholder}
      maxLength={150}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur(); // simpan lewat onBlur
        if (e.key === "Escape") {
          cancelled.current = true;
          e.currentTarget.blur();
        }
      }}
      className={`w-full border-b-2 border-[#0101B7] bg-transparent outline-none disabled:opacity-50 ${className}`}
    />
  );
}