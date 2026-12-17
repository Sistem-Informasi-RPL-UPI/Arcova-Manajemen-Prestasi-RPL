import { deleteBlobFileByUrl, uploadFileToBlob } from "@/lib/blob-upload"; // sesuaikan path helper-mu
import { prisma } from "@/lib/prisma";
import type { Berita } from "@/types/landing";

const EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export async function uploadImage(body: Buffer, contentType: string) {
  const type = contentType.split(";")[0].trim();
  if (!EXT[type]) throw new Error(`Tipe gambar tidak didukung (${type || "tidak diketahui"})`);
  const file = new File([new Uint8Array(body)], `berita${EXT[type]}`, { type });
  const { url } = await uploadFileToBlob(file, {
    folder: "berita",
    allowedMimeTypes: Object.keys(EXT),
  });
  return url;
}

/** Ganti isi tabel berita, lalu hapus gambar lama dari Blob. */
export async function saveBerita(items: Berita[]) {
  const old = await prisma.berita.findMany({ select: { image: true } });

  await prisma.$transaction([
    prisma.berita.deleteMany(),
    prisma.berita.createMany({
      data: items.map((item, index) => ({
        title: item.title,
        excerpt: item.excerpt,
        image: item.image || null,
        url: item.url,
        order: index,
      })),
    }),
  ]);

  const keep = new Set(items.map((i) => i.image));
  for (const { image } of old) {
    if (image && !keep.has(image)) await deleteBlobFileByUrl(image);
  }
}
