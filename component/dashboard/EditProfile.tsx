
"use client";

import { useState } from "react";
import type { DashboardData } from "@/types/dashboard";

export default function EditProfile({
  data,
}: {
  data: DashboardData["mahasiswa"];
}) {
  const [email, setEmail] = useState(data.email ?? "");
  const [foto, setFoto] = useState(data.foto ?? "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  function handlePhotoChange(file?: File) {
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Gunakan foto JPG, PNG, atau WebP.");
      setSuccess(false);
      return;
    }

    if (file.size > 300 * 1024) {
      setMessage("Ukuran foto maksimal 300 KB.");
      setSuccess(false);
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setFoto(String(reader.result));
      setMessage("");
    };

    reader.onerror = () => {
      setMessage("Gagal membaca foto.");
      setSuccess(false);
    };

    reader.readAsDataURL(file);
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const response = await fetch("/api/mahasiswa/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          foto: foto.startsWith("data:image/") ? foto : "",
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal menyimpan profil.");
      }

      setMessage("Profil berhasil diperbarui.");
      setSuccess(true);

      window.location.reload();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-xl bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-slate-900">
          Edit Profil
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Foto dan email ini akan ditampilkan pada profil publikmu.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-3 block text-sm font-semibold text-slate-700">
            Foto Profil
          </label>

          <div className="flex items-center gap-4">
            <div className="h-20 w-20 overflow-hidden rounded-full bg-slate-100">
              {foto ? (
                <img
                  src={foto}
                  alt="Preview foto profil"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-2xl font-bold text-slate-400">
                  {data.nama.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <label className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Pilih Foto
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(event) =>
                  handlePhotoChange(event.target.files?.[0])
                }
              />
            </label>
          </div>

          <p className="mt-2 text-xs text-slate-500">
            JPG, PNG, atau WebP. Maksimal 300 KB.
          </p>
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Email
          </label>

          <input
            id="profile-email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Masukkan email"
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600"
          />
        </div>

        {message && (
          <p
            className={`text-sm ${
              success ? "text-green-600" : "text-red-600"
            }`}
          >
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-[#2032B5] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </form>
    </section>
  );
}
