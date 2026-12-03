import { prisma } from "@/lib/prisma";
import { kataKunci } from "@/lib/pengguna/validasi";

export const UKURAN_HALAMAN = 12;

/** Data publik hasil pencarian. NIM sengaja tidak disertakan. */
export interface HasilCari {
  id: string; // id profil publik (/mahasiswa/<id>)
  nama: string;
  angkatan: string;
  poin: number;
  totalPrestasi: number;
}

export interface HalamanHasil {
  items: HasilCari[];
  total: number;
  page: number;
  totalPages: number;
}

/**
 * Cari mahasiswa berdasarkan nama. Semua kata yang diketik harus ada di nama
 * (urutan bebas), huruf besar/kecil tidak berpengaruh. Hanya mahasiswa yang
 * sudah punya profil (baris mahasiswa_extend) yang ditampilkan.
 */
export async function cariMahasiswa(q: unknown, halaman = 1): Promise<HalamanHasil> {
  const kata = kataKunci(q);
  if (kata.length === 0) return { items: [], total: 0, page: 1, totalPages: 0 };

  const where = {
    mahasiswaExtends: { some: {} },
    AND: kata.map((k) => ({ full_name: { contains: k } })),
  };

  const total = await prisma.mahasiswa.count({ where });
  const totalPages = Math.ceil(total / UKURAN_HALAMAN);
  const page = Math.min(Math.max(Math.trunc(halaman) || 1, 1), Math.max(totalPages, 1));

  const rows = await prisma.mahasiswa.findMany({
    where,
    orderBy: [{ full_name: "asc" }, { id: "asc" }],
    skip: (page - 1) * UKURAN_HALAMAN,
    take: UKURAN_HALAMAN,
    select: {
      id: true,
      full_name: true,
      angkatan: true,
      mahasiswaExtends: { select: { poins: true, totalPrestasi: true }, take: 1 },
    },
  });

  return {
    items: rows.map((m) => ({
      id: m.id,
      nama: m.full_name,
      angkatan: m.angkatan,
      poin: m.mahasiswaExtends[0]?.poins ?? 0,
      totalPrestasi: m.mahasiswaExtends[0]?.totalPrestasi ?? 0,
    })),
    total,
    page,
    totalPages,
  };
}
