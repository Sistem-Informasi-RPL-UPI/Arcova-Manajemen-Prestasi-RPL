import type { PrismaClient } from "@prisma/client";
import { beritaRpl } from "../../lib/data";

export async function seedBerita(prisma: PrismaClient): Promise<void> {
  console.log("Seeding tabel Berita...");

  await prisma.berita.createMany({
    data: beritaRpl.map((item, index) => ({
      title: item.title,
      excerpt: item.excerpt,
      image: item.image || null,
      url: item.url,
      order: index,
    })),
  });

  console.log(`✓ Berhasil seed ${beritaRpl.length} data Berita.`);
}
