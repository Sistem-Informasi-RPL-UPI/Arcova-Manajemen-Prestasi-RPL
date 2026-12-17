"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Play, Newspaper, XCircle, Trash2 } from "lucide-react";
import type { Progress } from "@/lib/scraper";
import { DEFAULT_LIMIT, MAX_LIMIT } from "@/lib/scraper-config";
import type { Berita } from "@/types/landing";

const SOURCES = { website: "Website RPL", instagram: "Instagram @rpl_upi" } as const;
type Source = keyof typeof SOURCES;

export default function ScraperPage() {
  const [source, setSource] = useState<Source>("website");
  const [berita, setBerita] = useState<Berita[]>([]);
  const [reload, setReload] = useState(0);
  const [steps, setSteps] = useState<Progress[]>([]);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("");
  // String agar kolom bisa dikosongkan saat mengetik; divalidasi saat tombol ditekan.
  const [limit, setLimit] = useState(String(DEFAULT_LIMIT));

  useEffect(() => {
    fetch("/api/scrape")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setBerita)
      .catch(() => setMessage("Gagal memuat daftar berita."));
  }, [reload]);

  const hasFailed =
    steps.some((s) => s.status === "error") || message.startsWith("Gagal") || message.startsWith("Scraping berhenti");

  const [deleting, setDeleting] = useState("");
  const [adminKey, setAdminKey] = useState("");

  async function remove(item: Berita) {
    if (!window.confirm(`Hapus berita "${item.title}"?`)) return;
    setDeleting(item.url);
    setMessage("");
    try {
      const res = await fetch("/api/scrape", {
        method: "DELETE",
        headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
        body: JSON.stringify({ url: item.url }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message ?? `HTTP ${res.status}`);
      }
      setSteps([]);
      setMessage("Berita dihapus.");
      setReload((n) => n + 1);
    } catch (error) {
      setMessage(`Gagal menghapus: ${(error as Error).message}`);
    } finally {
      setDeleting("");
    }
  }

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
        headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
        body: JSON.stringify({ limit: count, source }),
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
          ? "Selesai. Database sudah diperbarui."
          : "Scraping berhenti. Database tidak diubah.",
      );
      if (saved) setReload((n) => n + 1);
    } catch (error) {
      setMessage(`Gagal menjalankan scraper: ${(error as Error).message}`);
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F2F7FF] px-5 py-7 sm:px-8 lg:px-12">
      <main className="mx-auto max-w-360 space-y-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
              Manajemen Berita RPL
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Perbarui berita dari portal RPL UPI atau Instagram @rpl_upi.
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
              Kunci admin
              <input
                type="password"
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                className="h-11 w-40 rounded-xl border border-[#DFE7F2] bg-white px-3 text-sm text-slate-900 shadow-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
              Jumlah berita (1–{MAX_LIMIT})
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_LIMIT}
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                disabled={running}
                className="h-11 w-36 rounded-xl border border-[#DFE7F2] bg-white px-3 text-sm font-medium text-slate-900 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#082DBD] disabled:opacity-60"
              />
            </label>

            <button
              type="button"
              onClick={start}
              disabled={running}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#082DBD] px-5 text-sm font-semibold text-white shadow-md transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {running ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Play size={16} />
              )}
              {running ? "Sedang berjalan..." : "Mulai Scraping"}
            </button>
          </div>
        </div>

        <div
          role="group"
          aria-label="Sumber berita"
          className="inline-flex gap-1 rounded-xl border border-[#DFE7F2] bg-white p-1"
        >
          {(Object.keys(SOURCES) as Source[]).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={source === s}
              disabled={running}
              onClick={() => {
                setSource(s);
                setSteps([]);
                setMessage("");
              }}
              className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 ${
                source === s ? "bg-[#082DBD] text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {SOURCES[s]}
            </button>
          ))}
        </div>

        <section className="rounded-2xl border border-[#DFE7F2] bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-base font-bold text-slate-900">
            Progress Scraper {SOURCES[source]}
          </h2>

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
            <p className="mt-4 py-8 text-center text-sm text-slate-500">
              Tentukan jumlah berita, lalu tekan &ldquo;Mulai Scraping&rdquo;.
            </p>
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
              {hasFailed ? <XCircle size={18} /> : <CheckCircle2 size={18} />}
              <span>{message}</span>
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
            Daftar Berita ({berita.length})
          </h2>

          {berita.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
              <Newspaper size={22} className="mx-auto text-slate-400" />
              <p className="mt-3 text-sm font-semibold text-slate-600">Belum ada berita.</p>
              <p className="mt-1 text-xs text-slate-400">
                Jalankan scraping untuk mengambil berita dari {SOURCES[source]}.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {berita.map((b) => (
                <article
                  key={b.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                >
                  {b.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.image} alt="" className="aspect-[16/9] w-full object-cover" />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="aspect-[16/9] w-full bg-gradient-to-br from-sky-200 via-indigo-200 to-amber-100"
                    />
                  )}
                  <div className="flex flex-1 flex-col p-3.5 sm:p-5">
                    <h3 className="line-clamp-2 text-xs font-bold leading-snug text-slate-900 sm:text-sm">
                      {b.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-slate-500">
                      {b.excerpt}
                    </p>
                    <a
                      href={b.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 rounded-lg bg-[#2032B5] px-4 py-2.5 text-center text-xs font-semibold text-white hover:bg-[#182696]"
                    >
                      Baca Selengkapnya &rarr;
                    </a>
                    <button
                      type="button"
                      onClick={() => remove(b)}
                      disabled={running || deleting !== ""}
                      className="mt-2 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {deleting === b.url ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                      Hapus
                    </button>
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
  const label = { loading: "Memproses", success: "Berhasil", error: "Gagal" }[status];
  return (
    <span role="img" aria-label={label} className="inline-flex shrink-0">
      {status === "loading" && <Loader2 size={18} className="animate-spin text-[#082DBD]" />}
      {status === "success" && <CheckCircle2 size={18} className="text-emerald-600" />}
      {status === "error" && <XCircle size={18} className="text-red-600" />}
    </span>
  );
}
