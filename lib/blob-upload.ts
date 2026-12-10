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
  mimetypes: string;
  fileRecord: Files;
}

/**
 * Helper simpel untuk mengupload file (gambar/PDF) ke Vercel Blob
 * sekaligus mencatat hasilnya ke tabel `Files` di database.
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

  try {
    const fileRecord = await prisma.files.create({
      data: {
        mimetypes: ext,
        attachmentPath: blob.url,
      },
    });

    return {
      id: fileRecord.id,
      url: blob.url,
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

  if (existing.attachmentPath.startsWith("http")) {
    await del(existing.attachmentPath, {
      token: process.env.BLOB_READ_WRITE_TOKEN?.trim(),
    }).catch(() => undefined);
  }

  return true;
}

/**
 * Menghapus file dari tabel `Files` dan Vercel Blob berdasarkan URL blob.
 */
export async function deleteBlobFileByUrl(url: string): Promise<void> {
  if (!url.startsWith("http")) return;

  await prisma.files
    .deleteMany({ where: { attachmentPath: url } })
    .catch(() => undefined);
  await del(url, {
    token: process.env.BLOB_READ_WRITE_TOKEN?.trim(),
  }).catch(() => undefined);
}
