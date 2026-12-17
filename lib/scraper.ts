import { writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import * as cheerio from "cheerio";
import type { BrowserContext } from "playwright-core";
import { saveBerita, uploadImage } from "@/lib/berita-storage";
import { openBrowser } from "@/lib/browser";
import { DEFAULT_LIMIT } from "@/lib/scraper-config";
import type { Berita } from "@/types/landing";

const SOURCE_URL =
  "https://kd-cibiru.upi.edu/index.php?option=com_sppagebuilder&view=page&id=40";
const EXCERPT_MAX = 380;
const DETAIL_CONCURRENCY = 3;
// Di Vercel memori terbatas dan upload berjalan paralel, jadi dibuat kecil.
const IMAGE_CONCURRENCY = 2;

const DEBUG_FILE = path.join(os.tmpdir(), "rpl-scraper-debug.html");
const DETAIL_DEBUG_FILE = path.join(os.tmpdir(), "rpl-scraper-detail-debug.html");

export type Progress = {
  id: string;
  label: string;
  status: "loading" | "success" | "error";
  detail?: string;
};

/* ------------------------------ browser ------------------------------ */

async function fetchHtml(context: BrowserContext, url: string) {
  const page = await context.newPage();
  try {
    const res = await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 30_000,
    });

    // Tunggu sampai halaman Joomla yang asli termuat. Halaman verifikasi Cloudflare
    // tidak punya elemen ini, jadi tidak tergantung bahasa judulnya.
    try {
      await page.waitForSelector("#sp-main-body", {
        state: "attached",
        timeout: 60_000,
      });
    } catch {
      throw new Error(
        `Halaman asli tidak termuat dalam 60 detik (judul: "${await page.title()}", HTTP ${res?.status()}). ` +
          "Kemungkinan diblokir Cloudflare.",
      );
    }
    return await page.content();
  } finally {
    await page.close();
  }
}

/* ------------------------------- parsing ------------------------------ */

/** Ambil teks bersih; <br> dan elemen blok diberi spasi agar kata tidak menempel. */
function cleanText($: cheerio.CheerioAPI, el: cheerio.Cheerio<any>) {
  const copy = el.clone();
  copy.find("script, style").remove();
  copy.find("br").replaceWith(" ");
  copy.find("p, li, div, h2, h3, h4").append(" ");
  return copy.text().replace(/\s+/g, " ").trim();
}

/** Potong di akhir kalimat; kalau tidak ada, potong di batas kata. */
function shorten(text: string) {
  if (text.length <= EXCERPT_MAX) return text;
  const cut = text.slice(0, EXCERPT_MAX);
  const end = Math.max(
    cut.lastIndexOf(". "),
    cut.lastIndexOf("! "),
    cut.lastIndexOf("? "),
  );
  if (end > 150) return cut.slice(0, end + 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}...`;
}

/** URL absolut dengan karakter asli (spasi, emoji, dst. tidak di-encode), tanpa fragment Joomla. */
export function cleanImageUrl(src: string) {
  const url = new URL(src, SOURCE_URL);
  url.hash = "";
  try {
    // decodeURI tidak menyentuh %23, %3F, %2F, dst., jadi URL tetap valid.
    return decodeURI(url.href);
  } catch {
    return url.href;
  }
}

type Card = Omit<Berita, "id"> & { time: number };

/** Semua kartu di halaman, diurutkan dari yang paling baru (berdasarkan tanggal terbit). */
export function parseList(html: string) {
  const $ = cheerio.load(html);
  const cards: Card[] = [];

  $(".sppb-addon-articles .sppb-addon-article").each((_, node) => {
    const card = $(node);
    const link = card.find(".sppb-article-info-wrap h3 a").first();
    const title = link.text().replace(/\s+/g, " ").trim();
    const href = link.attr("href");
    if (!title || !href) return;

    const src = card.find("a.sppb-article-img-wrap img").attr("src");
    const time = Date.parse(card.find("time[datetime]").attr("datetime") ?? "");

    cards.push({
      title,
      excerpt: cleanText($, card.find(".sppb-article-introtext")),
      image: src ? cleanImageUrl(src) : "",
      url: new URL(href, SOURCE_URL).href,
      time: Number.isNaN(time) ? 0 : time,
    });
  });

  // sort() stabil: berita dengan waktu sama tetap mengikuti urutan di halaman.
  return cards.sort((a, b) => b.time - a.time);
}

/** Ambil `limit` berita terbaru yang punya gambar. */
export function pickLatest(cards: Card[], limit: number) {
  const picked: Berita[] = [];
  let skipped = 0;
  for (const c of cards) {
    if (picked.length >= limit) break;
    if (!c.image) {
      skipped++; // landing page butuh gambar, jadi berita tanpa gambar dilewati
      continue;
    }
    picked.push({
      id: `berita-${picked.length + 1}`,
      title: c.title,
      excerpt: c.excerpt,
      image: c.image,
      url: c.url,
    });
  }
  return { picked, skipped };
}

/** Ringkasan di halaman daftar terpotong ("..."), jadi ambil isi dari halaman detail. */
async function fetchExcerpt(context: BrowserContext, url: string) {
  const html = await fetchHtml(context, url);
  const $ = cheerio.load(html);

  const body = $('[itemprop="articleBody"], .com-content-article__body').first();
  let text = cleanText($, body);

  if (!text) {
    // Cadangan: gabungkan paragraf yang cukup panjang di area konten utama.
    text = $("#sp-component p")
      .map((_, p) => cleanText($, $(p)))
      .get()
      .filter((t) => t.length > 40)
      .join(" ");
  }

  if (!text) {
    await writeFile(DETAIL_DEBUG_FILE, html, "utf8").catch(() => {});
    return null;
  }
  return shorten(text);
}

/* ------------------------------- gambar ------------------------------- */

/**
 * Server kampus memblok hotlink, jadi gambar diambil lewat sesi browser
 * yang sama lalu diunggah ke Vercel Blob.
 */
async function copyImage(context: BrowserContext, remoteUrl: string) {
  const res = await context.request.get(new URL(remoteUrl).href, {
    headers: { Referer: SOURCE_URL },
    timeout: 30_000,
  });
  if (!res.ok()) throw new Error(`HTTP ${res.status()}`);
  return uploadImage(await res.body(), res.headers()["content-type"] ?? "");
}

/* ------------------------------- runner ------------------------------- */

function errorMessage(error: unknown) {
  if (!(error instanceof Error)) return String(error);
  const cause = error.cause as { code?: string } | undefined;
  return cause?.code ? `${error.message} (${cause.code})` : error.message;
}

/** Jalankan worker untuk semua item dengan maksimal `size` yang berjalan bersamaan. */
async function pool<T>(
  items: T[],
  size: number,
  worker: (item: T, index: number) => Promise<void>,
) {
  let next = 0;
  const runners = Array.from(
    { length: Math.min(size, items.length) },
    async () => {
      while (next < items.length) {
        const i = next++;
        await worker(items[i], i);
      }
    },
  );
  await Promise.all(runners);
}

export async function runScraper(
  report: (p: Progress) => void,
  limit = DEFAULT_LIMIT,
) {
  async function step<T>(
    id: string,
    label: string,
    task: () => T | Promise<T>,
    detailOf?: (result: T) => string | undefined,
  ): Promise<T> {
    report({ id, label, status: "loading" });
    try {
      const result = await task();
      report({ id, label, status: "success", detail: detailOf?.(result) });
      return result;
    } catch (error) {
      report({ id, label, status: "error", detail: errorMessage(error) });
      throw error;
    }
  }

  /** Satu baris progress untuk banyak item, diperbarui di tempat. */
  async function batch<T>(
    id: string,
    title: string,
    items: T[],
    size: number,
    worker: (item: T, index: number) => Promise<void>,
    summary: () => { failed: number; detail?: string },
  ) {
    let done = 0;
    const label = () => `${title} (${done}/${items.length})`;
    report({ id, label: label(), status: "loading" });
    await pool(items, size, async (item, i) => {
      await worker(item, i);
      done++;
      report({ id, label: label(), status: "loading" });
    });
    const { failed, detail } = summary();
    report({
      id,
      label: label(),
      status: failed > 0 && failed === items.length ? "error" : "success",
      detail,
    });
  }

  const context = await step("browser", "Membuka browser", () => openBrowser("id-ID"));
  try {
    const html = await step(
      "fetch",
      `Mengecek ketersediaan ${SOURCE_URL}`,
      () => fetchHtml(context, SOURCE_URL),
    );

    const found = await step(
      "format",
      "Mengonfirmasi format HTML cocok dengan scraper",
      async () => {
        const cards = parseList(html);
        if (cards.length === 0) {
          await writeFile(DEBUG_FILE, html, "utf8");
          throw new Error(
            `Tidak ada kartu berita (judul halaman: "${cheerio.load(html)("title").text().trim()}").`,
          );
        }
        return { ...pickLatest(cards, limit), total: cards.length };
      },
      ({ picked, total, skipped }) => {
        const notes = [
          `${picked.length} dari ${total} berita dipilih (terbaru lebih dulu)`,
        ];
        if (picked.length < limit)
          notes.push(`diminta ${limit}, hanya ${picked.length} yang punya gambar`);
        if (skipped > 0) notes.push(`${skipped} berita tanpa gambar dilewati`);
        return notes.join("; ");
      },
    );
    const items = found.picked;

    // Isi lengkap dari halaman detail. Satu berita gagal tidak menghentikan proses.
    let noBody = 0;
    let detailError = "";
    await batch(
      "detail",
      "Mengambil isi lengkap berita",
      items,
      DETAIL_CONCURRENCY,
      async (item) => {
        try {
          const full = await fetchExcerpt(context, item.url);
          if (full) item.excerpt = full;
          else noBody++;
        } catch (error) {
          noBody++;
          detailError ||= errorMessage(error);
        }
      },
      () => ({
        failed: noBody,
        detail: noBody
          ? `${noBody} berita memakai ringkasan dari halaman daftar` +
            (detailError ? `. Contoh error: ${detailError}` : "")
          : undefined,
      }),
    );

    // Gambar diunggah ke Blob. Gagal satu gambar tidak menghentikan proses.
    let imageFailed = 0;
    let imageError = "";
    await batch(
      "image",
      "Mengunggah gambar",
      items,
      IMAGE_CONCURRENCY,
      async (item) => {
        if (!item.image) return;
        try {
          item.image = await copyImage(context, item.image);
        } catch (error) {
          imageFailed++;
          imageError ||= errorMessage(error);
        }
      },
      () => ({
        failed: imageFailed,
        detail: imageFailed
          ? `${imageFailed} gambar gagal diunggah, memakai URL asli. Contoh error: ${imageError}`
          : undefined,
      }),
    );

    await step("save", `Menyimpan ${items.length} berita ke database`, () =>
      saveBerita(items),
    );
  } finally {
    await context.close();
  }
}