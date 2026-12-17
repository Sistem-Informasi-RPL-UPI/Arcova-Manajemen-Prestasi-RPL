import type { BrowserContext } from "playwright-core";
import { saveBerita, uploadImage } from "@/lib/berita-storage";
import { openBrowser } from "@/lib/browser";
import type { Progress } from "@/lib/scraper";
import { DEFAULT_LIMIT } from "@/lib/scraper-config";
import type { Berita } from "@/types/landing";

const PROFILE_URL = "https://www.instagram.com/rpl_upi/";

type Post = { id: string; caption: string; image: string; url: string };

async function collectPosts(context: BrowserContext, limit: number) {
  const page = await context.newPage();
  await page.goto(PROFILE_URL, { waitUntil: "domcontentloaded", timeout: 30_000 });

  const selector = 'a[href*="/p/"], a[href*="/reel/"]';
  await page.waitForSelector(selector, { timeout: 20_000 }).catch(() => {
    throw new Error("Postingan tidak muncul (kemungkinan diminta login oleh Instagram)");
  });
  const links = await page.$$eval(selector, (els) =>
    els.map((a) => (a as HTMLAnchorElement).href),
  );

  const posts: Post[] = [];
  for (const url of new Set(links)) {
    if (posts.length >= limit) break;
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30_000 });
    const meta = (name: string) =>
      page
        .locator(`meta[property="${name}"]`)
        .getAttribute("content", { timeout: 10_000 })
        .catch(() => null);

    const image = await meta("og:image");
    const description = (await meta("og:description")) ?? "";
    if (image) {
      posts.push({
        id: url.split("/").filter(Boolean).pop()!,
        caption: description.match(/:\s*"([\s\S]*)"/)?.[1] ?? description,
        image,
        url,
      });
    }
    await page.waitForTimeout(2_000); // jeda antar halaman
  }
  return posts;
}

/** Baris pertama caption jadi judul, sisanya jadi ringkasan. */
function splitCaption(caption: string) {
  const [first = "", ...rest] = caption
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const title =
    first.length > 100 ? `${first.slice(0, 97)}...` : first || "Postingan RPL UPI";
  const body = (rest.join(" ") || first).replace(/\s+/g, " ");
  const excerpt = body.length > 380 ? `${body.slice(0, 377)}...` : body;
  return { title, excerpt };
}

async function saveImage(context: BrowserContext, url: string) {
  const res = await context.request.get(url, { timeout: 30_000 });
  if (!res.ok()) throw new Error(`HTTP ${res.status()}`);
  return uploadImage(await res.body(), res.headers()["content-type"] ?? "");
}

export async function runInstagramScraper(
  report: (p: Progress) => void,
  limit = DEFAULT_LIMIT,
) {
  let current = { id: "browser", label: "Membuka browser" };
  const start = (id: string, label: string) => {
    current = { id, label };
    report({ ...current, status: "loading" });
  };
  const done = (detail?: string) =>
    report({ ...current, status: "success", detail });

  let context: BrowserContext | undefined;
  try {
    start("browser", "Membuka browser");
    context = await openBrowser("en-US");
    done();

    start("fetch", "Mengambil postingan Instagram");
    const posts = await collectPosts(context, limit);
    if (posts.length === 0) throw new Error("Tidak ada postingan yang terbaca");
    done(`${posts.length} postingan`);

    start("image", "Mengunduh gambar");
    const items: Berita[] = [];
    let failed = 0;
    for (const post of posts) {
      try {
        items.push({
          id: `ig-${post.id}`,
          ...splitCaption(post.caption),
          image: await saveImage(context, post.image),
          url: post.url,
        });
      } catch {
        failed++;
      }
    }
    if (items.length === 0) throw new Error("Semua gambar gagal diunduh");
    done(failed ? `${failed} postingan dilewati` : undefined);

    start("save", `Menyimpan ${items.length} berita ke database`);
    await saveBerita(items);
    done();
  } catch (error) {
    report({ ...current, status: "error", detail: (error as Error).message });
    throw error;
  } finally {
    await context?.close();
  }
}
