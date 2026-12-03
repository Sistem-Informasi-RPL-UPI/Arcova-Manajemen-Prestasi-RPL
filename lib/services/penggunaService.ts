import { rm } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { hashMahasiswaPassword } from "@/lib/mahasiswa-auth";
import type { DosenInput, MahasiswaInput } from "@/lib/pengguna/validasi";

/** Dilempar service; route mengubahnya jadi respons HTTP. */
export class PenggunaError extends Error {
  constructor(
    message: string,
    public status: 404 | 409,
    public field?: string,
  ) {
    super(message);
  }
}

function kodePrisma(e: unknown): string | undefined {
  return typeof e === "object" && e !== null && "code" in e ? String((e as { code: unknown }).code) : undefined;
}

function sebagaiDuplikat(e: unknown, field: "nim" | "nip", pesan: string): never {
  if (kodePrisma(e) === "P2002") throw new PenggunaError(pesan, 409, field);
  throw e;
}

function halamanAman(page: number, limit: number) {
  const take = Math.min(Math.max(Math.trunc(limit) || 10, 1), 50);
  const p = Math.max(Math.trunc(page) || 1, 1);
  return { take, skip: (p - 1) * take, page: p };
}

// ---------------------------------------------------------------- Mahasiswa

export interface MahasiswaRow {
  id: string;
  nim: string;
  full_name: string;
  angkatan: string;
  poins: number;
  totalPrestasi: number;
}

export async function daftarMahasiswa(opts: { kata: string[]; page: number; limit: number }) {
  const { take, skip, page } = halamanAman(opts.page, opts.limit);
  // Setiap kata harus cocok di nama ATAU NIM.
  const where = opts.kata.length
    ? { AND: opts.kata.map((k) => ({ OR: [{ full_name: { contains: k } }, { nim: { contains: k } }] })) }
    : {};

  const [total, rows] = await Promise.all([
    prisma.mahasiswa.count({ where }),
    prisma.mahasiswa.findMany({
      where,
      orderBy: [{ angkatan: "desc" }, { full_name: "asc" }],
      skip,
      take,
      select: {
        id: true,
        nim: true,
        full_name: true,
        angkatan: true,
        mahasiswaExtends: { select: { poins: true, totalPrestasi: true }, take: 1 },
      },
    }),
  ]);

  const items: MahasiswaRow[] = rows.map((m) => ({
    id: m.id,
    nim: m.nim,
    full_name: m.full_name,
    angkatan: m.angkatan,
    poins: m.mahasiswaExtends[0]?.poins ?? 0,
    totalPrestasi: m.mahasiswaExtends[0]?.totalPrestasi ?? 0,
  }));
  return { items, total, page, limit: take };
}

/** Membuat akun + baris `mahasiswa_extend` (dipakai dashboard/prestasi) dalam satu transaksi. */
export async function buatMahasiswa(input: MahasiswaInput) {
  try {
    return await prisma.$transaction(async (tx) => {
      const m = await tx.mahasiswa.create({
        data: {
          nim: input.nim,
          full_name: input.full_name,
          angkatan: input.angkatan,
          password: hashMahasiswaPassword(input.password ?? ""),
        },
        select: { id: true, nim: true, full_name: true, angkatan: true },
      });
      await tx.mahasiswaExtend.create({ data: { id: m.id, nim: m.nim } });
      return m;
    });
  } catch (e) {
    return sebagaiDuplikat(e, "nim", "NIM sudah terdaftar.");
  }
}

/** `password` hanya diubah bila diisi. NIM juga disalin ke `mahasiswa_extend`. */
export async function ubahMahasiswa(id: string, input: MahasiswaInput) {
  try {
    return await prisma.$transaction(async (tx) => {
      const ada = await tx.mahasiswa.findUnique({ where: { id }, select: { id: true } });
      if (!ada) throw new PenggunaError("Mahasiswa tidak ditemukan.", 404);

      const m = await tx.mahasiswa.update({
        where: { id },
        data: {
          nim: input.nim,
          full_name: input.full_name,
          angkatan: input.angkatan,
          ...(input.password ? { password: hashMahasiswaPassword(input.password) } : {}),
        },
        select: { id: true, nim: true, full_name: true, angkatan: true },
      });
      await tx.mahasiswaExtend.updateMany({ where: { id }, data: { nim: input.nim } });
      return m;
    });
  } catch (e) {
    if (e instanceof PenggunaError) throw e;
    return sebagaiDuplikat(e, "nim", "NIM sudah dipakai mahasiswa lain.");
  }
}

/**
 * Menghapus mahasiswa. Prestasinya ikut terhapus (cascade di database),
 * lalu folder unggahan `storage/uploads/<id>` dibersihkan.
 */
export async function hapusMahasiswa(id: string) {
  const ada = await prisma.mahasiswa.findUnique({ where: { id }, select: { id: true } });
  if (!ada) throw new PenggunaError("Mahasiswa tidak ditemukan.", 404);

  await prisma.mahasiswa.delete({ where: { id } });

  await rm(path.join(process.cwd(), "storage", "uploads", id), { recursive: true, force: true }).catch((e) =>
    console.error("Gagal menghapus folder unggahan:", e),
  );
}

// -------------------------------------------------------------------- Dosen

export interface DosenRow {
  id: string;
  nip: string;
  full_name: string;
}

export async function daftarDosen(opts: { kata: string[]; page: number; limit: number }) {
  const { take, skip, page } = halamanAman(opts.page, opts.limit);
  const where = opts.kata.length
    ? { AND: opts.kata.map((k) => ({ OR: [{ full_name: { contains: k } }, { nip: { contains: k } }] })) }
    : {};

  const [total, items] = await Promise.all([
    prisma.dosen.count({ where }),
    prisma.dosen.findMany({
      where,
      orderBy: { full_name: "asc" },
      skip,
      take,
      select: { id: true, nip: true, full_name: true },
    }),
  ]);
  return { items: items as DosenRow[], total, page, limit: take };
}

export async function buatDosen(input: DosenInput) {
  try {
    return await prisma.dosen.create({
      data: { nip: input.nip, full_name: input.full_name },
      select: { id: true, nip: true, full_name: true },
    });
  } catch (e) {
    return sebagaiDuplikat(e, "nip", "NIP sudah terdaftar.");
  }
}

export async function ubahDosen(id: string, input: DosenInput) {
  const ada = await prisma.dosen.findUnique({ where: { id }, select: { id: true } });
  if (!ada) throw new PenggunaError("Dosen tidak ditemukan.", 404);
  try {
    return await prisma.dosen.update({
      where: { id },
      data: { nip: input.nip, full_name: input.full_name },
      select: { id: true, nip: true, full_name: true },
    });
  } catch (e) {
    return sebagaiDuplikat(e, "nip", "NIP sudah dipakai dosen lain.");
  }
}

export async function hapusDosen(id: string) {
  const ada = await prisma.dosen.findUnique({ where: { id }, select: { id: true } });
  if (!ada) throw new PenggunaError("Dosen tidak ditemukan.", 404);
  await prisma.dosen.delete({ where: { id } });
}
