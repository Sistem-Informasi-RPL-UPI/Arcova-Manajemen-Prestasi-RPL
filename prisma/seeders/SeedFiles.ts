import type { PrismaClient } from "@prisma/client";

/**
 * ============================================================================
 * DATA SEEDER: Files (tabel: files)
 * ============================================================================
 * Ubah, tambah, atau hapus data pada array `filesData` di bawah ini.
 * - `mimetypes`: ekstensi file seperti ".pdf", ".png", ".jpg", ".jpeg" (maks 10 karakter).
 * - `attachmentPath`: path atau URL file lampiran (maks 500 karakter).
 */
export const filesData = [
  {
    id: "50000000-0000-4000-8000-000000000001",
    mimetypes: ".pdf",
    attachmentPath: "/uploads/certificates/gemastik-budi.pdf",
  },
  {
    id: "50000000-0000-4000-8000-000000000002",
    mimetypes: ".pdf",
    attachmentPath: "/uploads/certificates/icpc-siti.pdf",
  },
  {
    id: "50000000-0000-4000-8000-000000000003",
    mimetypes: ".png",
    attachmentPath: "/uploads/posters/lomba-nasional-2026.png",
  },
];

export async function seedFiles(prisma: PrismaClient): Promise<void> {
  for (const item of filesData) {
    await prisma.files.upsert({
      where: { id: item.id },
      update: {
        mimetypes: item.mimetypes,
        attachmentPath: item.attachmentPath,
      },
      create: item,
    });
  }

  console.log(`✓ SeedFiles: ${filesData.length} data berhasil di-seed.`);
}
