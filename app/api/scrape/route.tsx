import { deleteBlobFileByUrl } from "@/lib/blob-upload";
import { prisma } from "@/lib/prisma";
import type { Progress } from "@/lib/scraper";
import { DEFAULT_LIMIT, MAX_LIMIT } from "@/lib/scraper-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

function isAdmin(request: Request) {
  const key = process.env.SCRAPER_KEY;
  return Boolean(key) && request.headers.get("x-admin-key") === key;
}

const unauthorized = () => Response.json({ message: "Kunci admin salah" }, { status: 401 });

let running = false;

export async function GET() {
  const berita = await prisma.berita.findMany({
    orderBy: { order: "asc" },
  });
  return Response.json(berita);
}

export async function DELETE(request: Request) {
  if (!isAdmin(request)) return unauthorized();
  if (running) {
    return Response.json({ message: "Scraper masih berjalan" }, { status: 409 });
  }

  const body = await request.json().catch(() => null);
  const url = body?.url;
  if (typeof url !== "string" || !url) {
    return Response.json({ message: "URL berita wajib diisi" }, { status: 400 });
  }

  const items = await prisma.berita.findMany({ where: { url } });
  if (items.length === 0) {
    return Response.json({ message: "Berita tidak ditemukan" }, { status: 404 });
  }
  await prisma.berita.deleteMany({ where: { url } });

  // Hapus juga gambarnya di Blob.
  for (const { image } of items) {
    if (image) await deleteBlobFileByUrl(image);
  }
  return Response.json({ ok: true });
}

export async function POST(request: Request) {
  if (!isAdmin(request)) return unauthorized();

  const body = await request.json().catch(() => null);
  const limit = Number(body?.limit ?? DEFAULT_LIMIT);
  const source = body?.source === "instagram" ? "instagram" : "website";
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
        if (source === "instagram") {
          const { runInstagramScraper } = await import("@/lib/instagram-scraper");
          await runInstagramScraper(send, limit);
        } else {
          const { runScraper } = await import("@/lib/scraper");
          await runScraper(send, limit);
        }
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
