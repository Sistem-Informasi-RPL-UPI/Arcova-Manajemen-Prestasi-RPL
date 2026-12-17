import os from "node:os";
import path from "node:path";
import type { BrowserContext } from "playwright-core";

/** Di Vercel pakai Chromium serverless, di laptop pakai Playwright biasa. */
export async function openBrowser(locale = "id-ID"): Promise<BrowserContext> {
  const options = { locale, viewport: { width: 1366, height: 800 } };

  if (process.env.VERCEL) {
    const sparticuz = (await import("@sparticuz/chromium")).default;
    const { chromium } = await import("playwright-core");
    const browser = await chromium.launch({
      args: sparticuz.args,
      executablePath: await sparticuz.executablePath(),
      headless: true,
    });
    const context = await browser.newContext(options);
    context.on("close", () => void browser.close());
    return context;
  }

  // Di laptop pakai profil tetap, agar cookie Cloudflare yang sudah lolos terpakai lagi.
  const { chromium } = await import("playwright");
  const context = await chromium.launchPersistentContext(
    path.join(os.homedir(), ".rpl-scraper-profile"),
    { ...options, headless: false },
  );
  return context as unknown as BrowserContext;
}