"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

interface EditProfileModalProps {
  email?: string | null;
  foto?: string | null;
}

export default function EditProfileModal({
  email,
  foto,
}: EditProfileModalProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [newEmail, setNewEmail] = useState(email ?? "");
  const [newFoto, setNewFoto] = useState(foto ?? "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handlePhotoChange(file?: File) {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Format foto harus JPG, PNG, atau WebP.");
      return;
    }

    if (file.size > 300 * 1024) {
      setError("Ukuran foto maksimal 300 KB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setNewFoto(String(reader.result));
      setError("");
    };

    reader.readAsDataURL(file);
  }

  async function handleSave() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/mahasiswa/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: newEmail.trim(),
          foto: newFoto || null,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Gagal memperbarui profil.");
      }

      setIsOpen(false);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setNewEmail(email ?? "");
          setNewFoto(foto ?? "");
          setError("");
          setIsOpen(true);
        }}
        className="mt-3 rounded-lg border border-[#2032B5] px-4 py-2 text-sm font-semibold text-[#2032B5] transition hover:bg-blue-50"
      >
        Edit Profil
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                Edit Profil
              </h2>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-2xl text-slate-400 hover:text-slate-700"
                aria-label="Tutup"
              >
                &times;
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Foto Profil
                </label>

                <div className="flex items-center gap-4">
                  <div className="h-20 w-20 overflow-hidden rounded-full bg-slate-200">
                    {newFoto ? (
                      <img
                        src={newFoto}
                        alt="Preview foto profil"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-2xl text-slate-500">
                        ?
                      </div>
                    )}
                  </div>

                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(event) =>
                        handlePhotoChange(event.target.files?.[0])
                      }
                    />

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-lg border px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Pilih Foto
                    </button>

                    <p className="mt-1 text-xs text-slate-500">
                      JPG, PNG, atau WebP. Maksimal 300 KB.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Email
                </label>

                <input
                  id="profile-email"
                  type="email"
                  value={newEmail}
                  onChange={(event) => setNewEmail(event.target.value)}
                  placeholder="Masukkan email"
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-[#2032B5] focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={loading}
                  className="rounded-lg border px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={loading}
                  className="rounded-lg bg-[#2032B5] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                >
                  {loading ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
