"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Play, Newspaper, XCircle } from "lucide-react";
import type { Progress } from "@/lib/scraper";
import { DEFAULT_LIMIT, MAX_LIMIT } from "@/lib/scraper-config";
import { beritaRpl } from "@/lib/data";

export default function ScraperPage() {
  const router = useRouter();
  const [steps, setSteps] = useState<Progress[]>([]);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("");
  // String agar kolom bisa dikosongkan saat mengetik; divalidasi saat tombol ditekan.
  const [limit, setLimit] = useState(String(DEFAULT_LIMIT));

  async function start() {
    const count = Number(limit);
    if (limit.trim() === "" || !Number.isInteger(count) || count < 1 || count > MAX_LIMIT) {
      setSteps([]);
      setMessage(`Gagal: jumlah berita harus bilangan bulat antara 1 dan ${MAX_LIMIT}.`);
      return;
    }

    setSteps([]);
    setMessage("");
    setRunning(true);

    // Salinan lokal untuk menentukan hasil akhir.
    const all = new Map<string, Progress>();

    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ limit: count }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message ?? `HTTP ${res.status}`);
      }

      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const lines = (buffer + value).split("\n");
        buffer = lines.pop() ?? ""; // baris terakhir mungkin belum lengkap
        for (const line of lines) {
          const progress: Progress = JSON.parse(line);
          all.set(progress.id, progress);
        }
        setSteps([...all.values()]);
      }

      const saved = all.get("save")?.status === "success";
      setMessage(
        saved
          ? "Selesai. lib/data.ts sudah diperbarui."
          : "Scraping berhenti. lib/data.ts tidak diubah.",
      );
      if (saved) {
        router.refresh();
      }
    } catch (error) {
      setMessage(`Gagal menjalankan scraper: ${(error as Error).message}`);
    } finally {
      setRunning(false);
    }
  }

  const hasFailed = steps.some((s) => s.status === "error") || message.startsWith("Gagal");

  return (
    <div className="min-h-screen bg-[#F2F7FF] px-5 py-7 sm:px-8 lg:px-12">
      <main className="mx-auto max-w-360 space-y-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
              Manajemen Berita RPL
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Sinkronkan dan perbarui data berita terbaru dari portal RPL UPI.
            </p>
          </div>

          <div className="flex items-end gap-3">
            <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
              Jumlah berita (1–{MAX_LIMIT})
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_LIMIT}
                step={1}
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                disabled={running}
                className="h-11 w-36 rounded-xl border border-[#DFE7F2] bg-white px-3 text-sm font-medium text-slate-900 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#082DBD] disabled:cursor-not-allowed disabled:opacity-60"
              />
            </label>

            <button
              type="button"
              onClick={start}
              disabled={running}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#082DBD] px-5 text-sm font-semibold text-white shadow-md transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#082DBD] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {running ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Sedang berjalan...
                </>
              ) : (
                <>
                  <Play size={16} />
                  Mulai Scraping
                </>
              )}
            </button>
          </div>
        </div>

        <section className="rounded-2xl border border-[#DFE7F2] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#082DBD]">
                <Newspaper size={20} />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Progress Scraper Berita
                </h2>
                <p className="text-xs text-slate-500">
                  {running
                    ? "Sedang mengambil dan memproses berita..."
                    : steps.length > 0
                      ? "Riwayat proses scraping terakhir"
                      : "Klik tombol Mulai Scraping untuk memperbarui berita"}
                </p>
              </div>
            </div>
          </div>

          {steps.length > 0 ? (
            <ul aria-live="polite" className="mt-4 divide-y divide-slate-100">
              {steps.map((step) => (
                <li key={step.id} className="flex items-center justify-between gap-4 py-3.5 text-sm">
                  <div className="min-w-0 flex-1 break-words">
                    <p className="font-medium text-slate-800">{step.label}</p>
                    {step.detail && (
                      <p className="mt-0.5 text-xs text-slate-500">{step.detail}</p>
                    )}
                  </div>
                  <StatusIcon status={step.status} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Newspaper size={22} />
              </div>
              <p className="text-sm font-medium text-slate-600">
                Belum ada proses scraping yang dijalankan.
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Tentukan jumlah berita, lalu tekan &ldquo;Mulai Scraping&rdquo; untuk memulai.
              </p>
            </div>
          )}

          {message && (
            <div
              role="status"
              className={`mt-5 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium ${
                hasFailed
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-blue-200 bg-blue-50 text-[#082DBD]"
              }`}
            >
              {hasFailed ? (
                <XCircle size={18} className="shrink-0" />
              ) : (
                <CheckCircle2 size={18} className="shrink-0" />
              )}
              <span>{message}</span>
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              Daftar Berita ({beritaRpl.length})
            </h2>
          </div>

          {beritaRpl.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
              <p className="text-sm font-semibold text-slate-600">
                Belum ada berita.
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Jalankan scraping untuk mengambil berita terbaru dari portal RPL UPI.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {beritaRpl.map((b) => (
                <article
                  key={b.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                >
                  {b.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={b.image}
                      alt=""
                      className="aspect-[16/9] w-full shrink-0 object-cover"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="aspect-[16/9] w-full shrink-0 bg-gradient-to-br from-sky-200 via-indigo-200 to-amber-100"
                    />
                  )}
                  <div className="flex flex-1 flex-col p-3.5 sm:p-5">
                    <h3 className="line-clamp-2 text-xs font-bold leading-snug text-slate-900 sm:text-sm">
                      {b.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-3 flex-1 text-[11px] leading-relaxed text-slate-500 sm:mt-2 sm:text-xs">
                      {b.excerpt}
                    </p>
                    <a
                      href={b.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 rounded-lg bg-[#2032B5] px-3 py-2 text-center text-[11px] font-semibold text-white transition-colors hover:bg-[#182696] sm:mt-4 sm:px-4 sm:py-2.5 sm:text-xs"
                    >
                      Baca Selengkapnya &rarr;
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function StatusIcon({ status }: { status: Progress["status"] }) {
  if (status === "loading") {
    return (
      <span
        role="img"
        aria-label="Memproses"
        className="inline-flex shrink-0 items-center text-[#082DBD]"
      >
        <Loader2 size={18} className="animate-spin" />
      </span>
    );
  }
  const ok = status === "success";
  return (
    <span
      role="img"
      aria-label={ok ? "Berhasil" : "Gagal"}
      className={`inline-flex shrink-0 items-center ${ok ? "text-emerald-600" : "text-red-600"}`}
    >
      {ok ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
    </span>
  );
}