import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuthSession } from "@/lib/auth-session";
import {
  BlobUploadError,
  deleteBlobFileByUrl,
  uploadFileToBlob,
} from "@/lib/blob-upload";
import {
  EKSTENSI_FILE,
  MAKS_UKURAN_FILE,
  barisTerisi,
  bulanAcuan,
  hitungPoin,
  isVisible,
  pruneHidden,
  validasiForm,
  type CalcMethod,
  type FormFormat,
  type FormValues,
} from "@/lib/form/points";

/* ----------------------------------------------------------------------------
 * GET  /api/achievements?categoryId=...   (daftar untuk tabel /manage)
 * POST /api/achievements                  (simpan prestasi baru, multipart/form-data)
 * ------------------------------------------------------------------------- */

function gagal(message: string, status: number, errors?: Record<string, string>) {
  // `error` mengikuti types/ApiResponse, `message` dipakai komponen manage yang sudah ada.
  return NextResponse.json({ success: false, error: message, message, errors }, { status });
}

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuthSession();
    if (auth.errorResponse) return auth.errorResponse;

    const categoryId = request.nextUrl.searchParams.get("categoryId");
    if (!categoryId) return gagal("categoryId wajib diisi.", 400);

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true, title: true, isDisplayed: true, format: true, calculationMethod: true, calculation: true },
    });
    if (!category || !category.isDisplayed) return gagal("Kategori tidak ditemukan.", 404);

    // Mahasiswa hanya melihat prestasinya sendiri.
    const achievements = await prisma.achievement.findMany({
      where: { categoryId, mahasiswa: { nim: auth.user.subtitle } },
      select: {
        id: true,
        poin: true,
        identifierMonth: true,
        data: true,
        createdAt: true,
        mahasiswa: { select: { nim: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      { success: true, message: "Data achievement berhasil diambil.", data: { category, achievements } },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET /api/achievements Error:", error);
    return gagal("Gagal mengambil data achievement.", 500);
  }
}

export async function POST(request: NextRequest) {
  const tersimpan: string[] = []; // file yang sudah ditulis, dihapus jika database gagal

  try {
    const auth = await requireAuthSession();
    if (auth.errorResponse) return auth.errorResponse;

    const form = await request.formData();
    const categoryId = String(form.get("categoryId") ?? "");
    let values: FormValues;
    try {
      values = JSON.parse(String(form.get("data") ?? "{}"));
    } catch {
      return gagal("Format data tidak valid.", 400);
    }
    if (!categoryId) return gagal("categoryId wajib diisi.", 400);

    const mahasiswa = await prisma.mahasiswaExtend.findUnique({
      where: { nim: auth.user.subtitle },
      select: { id: true },
    });
    if (!mahasiswa) return gagal("Data mahasiswa tidak ditemukan.", 404);

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true, isDisplayed: true, format: true, calculationMethod: true, calculation: true },
    });
    if (!category || !category.isDisplayed) return gagal("Kategori tidak tersedia atau sedang disembunyikan.", 400);

    const format = category.format as unknown as FormFormat;
    const bersih = pruneHidden(format, values);

    // File: hanya field upload yang ada di format dan terlihat.
    const berkas = new Map<string, File>();
    for (const [nama, def] of Object.entries(format)) {
      const f = form.get(`file:${nama}`);
      if (def.questionType === "upload" && f instanceof File && f.size > 0) berkas.set(nama, f);
    }

    const errors = validasiForm(format, bersih, new Set(berkas.keys()));
    for (const [nama, f] of berkas) {
      const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
      if (!EKSTENSI_FILE.includes(ext)) errors[nama] = "File harus PDF, JPG, atau PNG.";
      else if (f.size > MAKS_UKURAN_FILE) errors[nama] = "Ukuran file maksimal 5 MB.";
    }
    if (Object.keys(errors).length > 0) return gagal("Data belum valid.", 422, errors);

    // Poin selalu dihitung ulang di server, nilai dari browser tidak dipercaya.
    const hasil = hitungPoin(category.calculationMethod as CalcMethod, format, category.calculation, bersih);
    if (!hasil.ok) return gagal(hasil.alasan, 422);

    // Upload file ke Vercel Blob dan catat di tabel `files`.
    const data: Record<string, unknown> = {};
    for (const [nama, nilai] of Object.entries(bersih)) {
      const def = format[nama];
      if (def.questionType === "table_data") data[nama] = barisTerisi(nilai);
      else if (def.questionType !== "upload") data[nama] = typeof nilai === "string" ? nilai.trim() : nilai;
    }
    for (const [nama, f] of berkas) {
      const uploaded = await uploadFileToBlob(f, {
        folder: `achievements/${mahasiswa.id}`,
      });
      tersimpan.push(uploaded.url);
      data[nama] = uploaded.url;
    }

    // Kumpulkan NIM dari tabel_data mahasiswa (jika ada) agar seluruh anggota terdaftar mendapat salinan prestasi yang sama.
    const tableNims = new Set<string>();
    for (const [nama, def] of Object.entries(format)) {
      const isMahasiswaTable =
        def.questionType === "table_data" &&
        isVisible(def, bersih) &&
        (def.matchTo === "mahasiswa" ||
          Object.keys(def.column ?? {}).some((c) => c.toUpperCase() === "NIM"));
      if (!isMahasiswaTable) continue;

      const nimCol = Object.keys(def.column ?? {}).find((c) => c.toUpperCase() === "NIM") ?? "NIM";
      for (const row of barisTerisi(bersih[nama])) {
        const nimVal = (row[nimCol] ?? "").trim();
        if (nimVal) tableNims.add(nimVal);
      }
    }

    const extraMahasiswa =
      tableNims.size > 0
        ? await prisma.mahasiswaExtend.findMany({
            where: { nim: { in: Array.from(tableNims) } },
            select: { id: true },
          })
        : [];
    const recipientIds = Array.from(
      new Set([mahasiswa.id, ...extraMahasiswa.map((m) => m.id)]),
    );

    const bulan = bulanAcuan(format, bersih, new Date());
    const dibuat = await prisma.$transaction(async (tx) => {
      let utama: { id: string; poin: number } | null = null;
      for (const targetId of recipientIds) {
        const a = await tx.achievement.create({
          data: {
            categoryId: category.id,
            mahasiswaId: targetId,
            poin: hasil.poin,
            identifierMonth: bulan,
            data: data as object,
          },
          select: { id: true, poin: true },
        });
        await tx.mahasiswaExtend.update({
          where: { id: targetId },
          data: { totalPrestasi: { increment: 1 }, poins: { increment: hasil.poin } },
        });
        if (targetId === mahasiswa.id) {
          utama = a;
        }
      }
      return utama!;
    });

    return NextResponse.json(
      { success: true, message: "Prestasi berhasil disimpan.", data: dibuat },
      { status: 201 },
    );
  } catch (error) {
    await Promise.all(tersimpan.map((url) => deleteBlobFileByUrl(url)));
    if (error instanceof BlobUploadError) {
      return gagal(error.message, error.status);
    }
    console.error("POST /api/achievements Error:", error);
    return gagal("Gagal menyimpan prestasi.", 500);
  }
}
