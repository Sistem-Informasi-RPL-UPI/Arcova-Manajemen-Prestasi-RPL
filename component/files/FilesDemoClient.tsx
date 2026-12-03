"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ExternalLink, FileText, Trash2, UploadCloud } from "lucide-react";

interface FileRecord {
  id: string;
  mimetypes: string;
  attachmentPath: string;
}

const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg"]);

export default function FilesDemoClient() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const fetchFiles = useCallback(async () => {
    setIsLoadingList(true);
    try {
      const res = await fetch("/api/files", { cache: "no-store" });
      const json = (await res.json()) as {
        success?: boolean;
        data?: FileRecord[];
      };
      if (res.ok && json.data) {
        setFiles(json.data);
      }
    } catch {
      // Abaikan error sementara saat memuat daftar
    } finally {
      setIsLoadingList(false);
    }
  }, []);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  const handleUpload = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedFile) {
      setFeedback({
        type: "error",
        message: "Pilih file gambar atau PDF terlebih dahulu.",
      });
      return;
    }

    setFeedback(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const res = await fetch("/api/files", {
        method: "POST",
        body: formData,
      });

      const json = (await res.json()) as {
        success?: boolean;
        message?: string;
      };

      if (!res.ok) {
        setFeedback({
          type: "error",
          message: json.message ?? "Gagal mengupload file.",
        });
        return;
      }

      setFeedback({
        type: "success",
        message: json.message ?? "File berhasil diupload.",
      });
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      await fetchFiles();
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi kesalahan jaringan saat mengupload file.",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/files?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { message?: string };
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: json.message ?? "Gagal menghapus file.",
        });
        return;
      }
      setFiles((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi kesalahan jaringan saat menghapus file.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* SECTION 1: Mengupload File */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-slate-900">
            1. Upload File ke Vercel Blob
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Unggah gambar (.png, .jpg, .jpeg) atau dokumen (.pdf) maksimal 5 MB.
            Data otomatis tersimpan ke tabel <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">files</code>.
          </p>
        </div>

        <form onSubmit={handleUpload} className="space-y-4">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center transition-colors hover:border-[#1006C9] hover:bg-[#F2F3FF]/50">
            <UploadCloud className="mb-2 h-8 w-8 text-[#1006C9]" />
            <span className="text-sm font-semibold text-slate-700">
              {selectedFile
                ? selectedFile.name
                : "Klik untuk memilih gambar atau PDF"}
            </span>
            <span className="mt-1 text-xs text-slate-500">
              {selectedFile
                ? `${(selectedFile.size / 1024).toFixed(1)} KB`
                : "Format: PNG, JPG, JPEG, PDF"}
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf"
              onChange={(e) => {
                setSelectedFile(e.target.files?.[0] ?? null);
                setFeedback(null);
              }}
              className="sr-only"
            />
          </label>

          {feedback && (
            <div
              role="alert"
              className={`rounded-lg border px-4 py-2.5 text-sm font-medium ${
                feedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {feedback.message}
            </div>
          )}

          <button
            type="submit"
            disabled={isUploading}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1006C9] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0d05a3] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isUploading ? "Mengupload..." : "Upload File"}
          </button>
        </form>
      </section>

      {/* SECTION 2: Menampilkan Hasil Upload dari Database */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              2. Hasil Upload dari Database (Tabel Files)
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Menampilkan seluruh file yang tercatat di tabel{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                files
              </code>
              .
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {files.length} file
          </span>
        </div>

        {isLoadingList ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Memuat daftar file...
          </div>
        ) : files.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
            Belum ada file yang diupload.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {files.map((item) => {
              const isImage = IMAGE_EXTENSIONS.has(
                item.mimetypes.toLowerCase()
              );

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-slate-50/40"
                >
                  <div className="flex h-44 items-center justify-center bg-slate-100">
                    {isImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.attachmentPath}
                        alt={`Upload ${item.id}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-600">
                        <FileText className="h-12 w-12 text-red-600" />
                        <span className="text-xs font-semibold uppercase">
                          Dokumen {item.mimetypes}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 p-4">
                    <div>
                      <span className="inline-block rounded bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#1006C9]">
                        {item.mimetypes}
                      </span>
                      <p
                        className="mt-1.5 truncate text-xs text-slate-500"
                        title={item.attachmentPath}
                      >
                        {item.attachmentPath}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <a
                        href={item.attachmentPath}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1006C9] hover:underline"
                      >
                        <span>Buka File</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>

                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{deletingId === item.id ? "Hapus..." : "Hapus"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
