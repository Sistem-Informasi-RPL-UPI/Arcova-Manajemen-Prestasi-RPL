import { randomUUID } from "node:crypto";
import path from "node:path";
import { del, put } from "@vercel/blob";
import type { Files } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const DEFAULT_ALLOWED_TYPES: Record<string, string[]> = {
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "application/pdf": [".pdf"],
};

const ALL_SUPPORTED_TYPES: Record<string, string[]> = {
  ...DEFAULT_ALLOWED_TYPES,
  "image/webp": [".webp"],
};

const DEFAULT_MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const BLOB_VIEW_PREFIX = "/api/files/view?url=";

export class BlobUploadError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "BlobUploadError";
    this.status = status;
  }
}

export interface UploadBlobOptions {
  folder?: string;
  maxSizeBytes?: number;
  allowedMimeTypes?: string[];
}

export interface UploadBlobResult {
  id: string;
  url: string;
  blobUrl: string;
  mimetypes: string;
  fileRecord: Files;
}

export function toBlobViewUrl(blobUrl: string): string {
  return `${BLOB_VIEW_PREFIX}${encodeURIComponent(blobUrl)}`;
}

export function isManagedBlobUrl(value: string): boolean {
  return value.startsWith("http") || value.startsWith(BLOB_VIEW_PREFIX);
}

export function extractBlobUrl(value: string): string | null {
  if (value.startsWith(BLOB_VIEW_PREFIX)) {
    const raw = value.slice(BLOB_VIEW_PREFIX.length);
    try {
      return decodeURIComponent(raw);
    } catch {
      return null;
    }
  }
  if (value.startsWith("http")) {
    return value;
  }
  return null;
}

/**
 * Helper untuk mengupload file (gambar/PDF) ke Vercel Blob (access: "private")
 * sekaligus mencatat hasilnya ke tabel `Files` di database.
 * Mengembalikan `url` berupa proxy route `/api/files/view?url=...` agar browser tidak terkena 403.
 */
export async function uploadFileToBlob(
  file: File,
  options: UploadBlobOptions = {}
): Promise<UploadBlobResult> {
  const {
    folder = "uploads",
    maxSizeBytes = DEFAULT_MAX_SIZE_BYTES,
    allowedMimeTypes,
  } = options;

  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();

  if (!token) {
    throw new BlobUploadError(
      "BLOB_READ_WRITE_TOKEN belum diatur pada environment server.",
      500
    );
  }

  if (!(file instanceof File) || file.size === 0) {
    throw new BlobUploadError("File wajib dipilih dan tidak boleh kosong.", 400);
  }

  const allowedMap = allowedMimeTypes
    ? Object.fromEntries(
        allowedMimeTypes
          .filter((mime) => mime in ALL_SUPPORTED_TYPES)
          .map((mime) => [mime, ALL_SUPPORTED_TYPES[mime]])
      )
    : DEFAULT_ALLOWED_TYPES;

  const allowedExtensions = new Set(Object.values(allowedMap).flat());
  const ext = path.extname(file.name).toLowerCase();

  if (!allowedExtensions.has(ext) || !(file.type in allowedMap)) {
    const extList = Array.from(allowedExtensions).join(", ");
    throw new BlobUploadError(
      `Format file tidak didukung. Hanya menerima ${extList}.`,
      400
    );
  }

  if (file.size > maxSizeBytes) {
    const maxMb = Math.round((maxSizeBytes / (1024 * 1024)) * 10) / 10;
    throw new BlobUploadError(
      `Ukuran file melebihi batas maksimal ${maxMb} MB.`,
      400
    );
  }

  const cleanFolder = folder.replace(/^\/+|\/+$/g, "");
  const pathname = `${cleanFolder}/${randomUUID()}${ext}`;

  const blob = await put(pathname, file, {
    access: "private",
    contentType: file.type,
    token,
  });

  const viewUrl = toBlobViewUrl(blob.url);

  try {
    const fileRecord = await prisma.files.create({
      data: {
        mimetypes: ext,
        attachmentPath: viewUrl,
      },
    });

    return {
      id: fileRecord.id,
      url: viewUrl,
      blobUrl: blob.url,
      mimetypes: ext,
      fileRecord,
    };
  } catch (dbError) {
    // Bersihkan blob jika penyimpanan ke database gagal
    await del(blob.url, { token }).catch(() => undefined);
    throw dbError;
  }
}

/**
 * Menghapus file dari tabel `Files` dan Vercel Blob berdasarkan ID record.
 */
export async function deleteBlobFileById(id: string): Promise<boolean> {
  const existing = await prisma.files.findUnique({ where: { id } });
  if (!existing) return false;

  await prisma.files.delete({ where: { id } });

  const realUrl = extractBlobUrl(existing.attachmentPath);
  if (realUrl) {
    await del(realUrl, {
      token: process.env.BLOB_READ_WRITE_TOKEN?.trim(),
    }).catch(() => undefined);
  }

  return true;
}

/**
 * Menghapus file dari tabel `Files` dan Vercel Blob berdasarkan URL proxy atau URL blob.
 */
export async function deleteBlobFileByUrl(url: string): Promise<void> {
  const realUrl = extractBlobUrl(url);
  if (!realUrl) return;

  await prisma.files
    .deleteMany({
      where: {
        attachmentPath: { in: [url, realUrl] },
      },
    })
    .catch(() => undefined);
  await del(realUrl, {
    token: process.env.BLOB_READ_WRITE_TOKEN?.trim(),
  }).catch(() => undefined);
}
