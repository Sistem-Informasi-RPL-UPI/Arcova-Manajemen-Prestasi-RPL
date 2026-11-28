"use client";

import { useEffect, useRef, useState } from "react";

export type LombaFormData = {
  poster: File | null;
  title: string;
  deadline: string;
  link: string;
};

type TambahLombaModalProps = {
  onClose: () => void;
  onSubmit: (data: LombaFormData) => void;
  // ada = mode edit, kosong/null = mode tambah
  initialData?: {
    title: string;
    deadline: string;
    link: string;
    posterUrl?: string;
  } | null;
};

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 " +
  "placeholder:text-slate-400 outline-none transition " +
  "focus:border-blue-600 focus:ring-2 focus:ring-blue-100 scheme-light";

// Tambahkan https:// otomatis kalau belum ada
function normalizeLink(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export default function TambahLombaModal({
  onClose,
  onSubmit,
  initialData,
}: TambahLombaModalProps) {
  const isEdit = !!initialData;

  const [poster, setPoster] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(
    initialData?.posterUrl ?? null
  );
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [deadline, setDeadline] = useState(initialData?.deadline ?? "");
  const [link, setLink] = useState(initialData?.link ?? "");
  const [error, setError] = useState("");

  // Menyimpan URL preview buatan modal ini saja (bukan posterUrl bawaan edit,
  // karena itu masih dipakai oleh kartu di grid)
  const ownUrl = useRef<string | null>(null);

  // Bersihkan URL preview saat modal ditutup
  useEffect(() => {
    return () => {
      if (ownUrl.current) URL.revokeObjectURL(ownUrl.current);
    };
  }, []);

  function handlePosterChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    // Bersihkan preview sebelumnya
    if (ownUrl.current) URL.revokeObjectURL(ownUrl.current);

    ownUrl.current = URL.createObjectURL(file);
    setPoster(file);
    setPreview(ownUrl.current);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!title.trim()) {
      setError("Judul lomba wajib diisi.");
      return;
    }

    if (!deadline) {
      setError("Tenggat lomba wajib diisi.");
      return;
    }

    if (!link.trim()) {
      setError("Link tujuan wajib diisi.");
      return;
    }

    setError("");

    onSubmit({
      poster,
      title: title.trim(),
      deadline,
      link: normalizeLink(link),
    });
  }

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-slate-900/40 px-4 py-6 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-185 overflow-y-auto rounded-3xl bg-white shadow-2xl">
        <form onSubmit={handleSubmit} noValidate>
          {/* Header Modal */}
          <div className="flex items-center justify-between px-7 pt-7">
            <h2 className="text-2xl font-bold text-slate-900">
              {isEdit ? "Edit Info Lomba" : "Tambah Info Lomba Baru"}
            </h2>

            <button
              type="button"
              onClick={onClose}
              className="text-2xl text-slate-400 transition hover:text-slate-700"
              aria-label="Tutup modal"
            >
              ×
            </button>
          </div>

          {/* Form */}
          <div className="space-y-5 px-7 py-6">
            {/* Upload Poster */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase text-slate-800">
                1. Gambar Poster Lomba
              </label>

              <label className="relative flex min-h-55 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-indigo-400 bg-slate-50 text-center transition hover:bg-indigo-50">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePosterChange}
                />

                {preview ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={preview}
                      alt="Preview poster lomba"
                      className="max-h-80 w-full object-contain"
                    />

                    <span className="absolute bottom-3 right-3 rounded-full bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-white">
                      Klik untuk ganti gambar
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-2xl text-blue-700">↑</span>

                    <span className="mt-2 text-sm font-semibold text-blue-700">
                      Upload File Poster
                    </span>

                    <span className="mt-1 text-xs text-slate-400">
                      Pilih gambar poster lomba
                    </span>
                  </>
                )}
              </label>
            </div>

            {/* Judul */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase text-slate-800">
                2. Judul Lomba <span className="text-blue-700">*</span>
              </label>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: IEEEtreme 20.0 — Global Competitive Programming"
                className={inputCls}
              />
            </div>

            {/* Tenggat dan Link */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase text-slate-800">
                  3. Tenggat Lomba <span className="text-blue-700">*</span>
                </label>

                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase text-slate-800">
                  4. Link Tujuan (Redirect){" "}
                  <span className="text-blue-700">*</span>
                </label>

                <input
                  type="text"
                  inputMode="url"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="https://contoh.com/pendaftaran"
                  className={inputCls}
                />
              </div>
            </div>

            {error && (
              <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                {error}
              </p>
            )}
          </div>

          {/* Footer Modal */}
          <div className="flex justify-end gap-3 border-t border-slate-100 px-7 py-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-200 px-6 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Batal
            </button>

            <button
              type="submit"
              className="rounded-full bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              {isEdit ? "Simpan Perubahan" : "Simpan & Publikasikan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}