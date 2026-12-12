import type { Progress } from "@/lib/scraper";
import { DEFAULT_LIMIT, MAX_LIMIT } from "@/lib/scraper-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

let running = false;

export async function POST(request: Request) {
  // Endpoint ini menulis ke source code, jadi hanya untuk development.
  if (process.env.NODE_ENV === "production") {
    return Response.json({ message: "Scraper hanya bisa dijalankan di development" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const limit = Number(body?.limit ?? DEFAULT_LIMIT);
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    return Response.json(
      { message: `Jumlah berita harus bilangan bulat 1–${MAX_LIMIT}` },
      { status: 400 },
    );
  }

  if (running) {
    return Response.json({ message: "Scraper masih berjalan" }, { status: 409 });
  }
  running = true;

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (progress: Progress) => {
        try {
          controller.enqueue(encoder.encode(JSON.stringify(progress) + "\n"));
        } catch {
          // Browser sudah menutup koneksi.
        }
      };

      try {
        const { runScraper } = await import("@/lib/scraper");
        await runScraper(send, limit);
      } catch {
        // Detail error sudah dikirim sebagai progress.
      } finally {
        running = false;
        try {
          controller.close();
        } catch {}
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}