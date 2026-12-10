import { NextRequest, NextResponse } from "next/server";
import { get } from "@vercel/blob";

function isAllowedVercelBlobUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname.endsWith(".blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

/**
 * GET /api/files/view?url=...
 * Proxy server-side untuk mengambil file dari Vercel Blob Private Store
 * menggunakan BLOB_READ_WRITE_TOKEN agar browser tidak terkena 403 Forbidden.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get("url")?.trim() ?? "";

  if (!url || !isAllowedVercelBlobUrl(url)) {
    return NextResponse.json(
      { success: false, message: "URL file tidak valid." },
      { status: 400 }
    );
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (!token) {
    return NextResponse.json(
      {
        success: false,
        message: "BLOB_READ_WRITE_TOKEN belum diatur pada server.",
      },
      { status: 500 }
    );
  }

  try {
    const result = await get(url, {
      access: "private",
      token,
    });

    if (!result) {
      return NextResponse.json(
        { success: false, message: "File tidak ditemukan." },
        { status: 404 }
      );
    }

    return new NextResponse(result.stream, {
      status: 200,
      headers: {
        "Content-Type":
          result.blob.contentType || "application/octet-stream",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (error) {
    console.error("GET /api/files/view Error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil file dari Vercel Blob." },
      { status: 500 }
    );
  }
}
