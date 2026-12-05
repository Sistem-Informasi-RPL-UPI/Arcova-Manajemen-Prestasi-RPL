
import { NextRequest, NextResponse } from "next/server";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { getCurrentNim } from "@/lib/auth-stub";
import { recalculateAchievementSummary } from "@/lib/services/achievementSummaryService";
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

function gagal(message: string, status: number) {
  return NextResponse.json(
    { success: false, message, error: message },
    { status },
  );
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    if (!id) {
      return gagal("ID prestasi wajib diisi.", 400);
    }

    const hasil = await prisma.$transaction(async (tx) => {
      // Pastikan prestasi merupakan milik mahasiswa yang sedang login.
      const achievement = await tx.achievement.findFirst({
        where: {
          id,
          mahasiswa: {
            nim: getCurrentNim(),
          },
        },
        select: {
          id: true,
          poin: true,
          mahasiswaId: true,
          data: true,
        },
      });

      if (!achievement) {
        return null;
      }

      // Hapus data prestasi.
      await tx.achievement.delete({
        where: { id: achievement.id },
      });

      // Hitung ulang total prestasi dan poin mahasiswa.
      await recalculateAchievementSummary(tx, achievement.mahasiswaId);

      return achievement;
    });

    if (!hasil) {
      return gagal("Prestasi tidak ditemukan.", 404);
    }

    // Hapus file upload yang terkait dengan prestasi.
    const prefix = `/storage/uploads/${hasil.mahasiswaId}/`;

    if (
      hasil.data &&
      typeof hasil.data === "object" &&
      !Array.isArray(hasil.data)
    ) {
      const data = hasil.data as Record<string, unknown>;

      const filePaths = Object.values(data)
        .filter(
          (value): value is string =>
            typeof value === "string" && value.startsWith(prefix),
        )
        .map((value) =>
          path.join(
            process.cwd(),
            "storage",
            "uploads",
            hasil.mahasiswaId,
            path.basename(value),
          ),
        );

      await Promise.all(
        filePaths.map((filePath) =>
          unlink(filePath).catch((error: NodeJS.ErrnoException) => {
            if (error.code !== "ENOENT") {
              console.error("Gagal menghapus file:", error);
            }
          }),
        ),
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Prestasi berhasil dihapus.",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("DELETE /api/achievements/[id] Error:", error);
    return gagal("Gagal menghapus prestasi.", 500);
  }
}

/**
 * PUT /api/achievements/[id]
 * Memperbarui data prestasi mahasiswa.
 * File upload yang tidak diganti akan mempertahankan file lama.
 * Poin dihitung ulang berdasarkan data terbaru.
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const baru: string[] = [];

  try {
    const { id } = await params;

    if (!id) {
      return gagal("ID prestasi wajib diisi.", 400);
    }

    const lama = await prisma.achievement.findFirst({
      where: {
        id,
        mahasiswa: {
          nim: getCurrentNim(),
        },
      },
      select: {
        id: true,
        poin: true,
        mahasiswaId: true,
        data: true,
        category: {
          select: {
            id: true,
            format: true,
            calculationMethod: true,
            calculation: true,
          },
        },
      },
    });

    if (!lama) {
      return gagal("Prestasi tidak ditemukan.", 404);
    }

    const form = await request.formData();

    let values: FormValues;

    try {
      values = JSON.parse(String(form.get("data") ?? "{}"));
    } catch {
      return gagal("Format data tidak valid.", 400);
    }

    const format = lama.category.format as unknown as FormFormat;
    const bersih = pruneHidden(format, values);

    const dataLama = (
      lama.data &&
      typeof lama.data === "object" &&
      !Array.isArray(lama.data)
        ? lama.data
        : {}
    ) as Record<string, unknown>;

    const prefix = `/storage/uploads/${lama.mahasiswaId}/`;

    // File baru dari browser dan file lama yang masih digunakan.
    const berkas = new Map<string, File>();
    const dipertahankan = new Map<string, string>();

    for (const [nama, def] of Object.entries(format)) {
      if (def.questionType !== "upload" || !isVisible(def, bersih)) {
        continue;
      }

      const f = form.get(`file:${nama}`);
      const sebelumnya = dataLama[nama];

      if (f instanceof File && f.size > 0) {
        berkas.set(nama, f);
      } else if (
        typeof sebelumnya === "string" &&
        sebelumnya.startsWith(prefix)
      ) {
        dipertahankan.set(nama, sebelumnya);
      }
    }

    // Validasi data dan file.
    const errors = validasiForm(
      format,
      bersih,
      new Set([...berkas.keys(), ...dipertahankan.keys()]),
    );

    for (const [nama, f] of berkas) {
      const ext = f.name.split(".").pop()?.toLowerCase() ?? "";

      if (!EKSTENSI_FILE.includes(ext)) {
        errors[nama] = "File harus PDF, JPG, atau PNG.";
      } else if (f.size > MAKS_UKURAN_FILE) {
        errors[nama] = "Ukuran file maksimal 5 MB.";
      }
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Data belum valid.",
          message: "Data belum valid.",
          errors,
        },
        { status: 422 },
      );
    }

    // Hitung poin berdasarkan data terbaru.
    const hasil = hitungPoin(
      lama.category.calculationMethod as CalcMethod,
      format,
      lama.category.calculation,
      bersih,
    );

    if (!hasil.ok) {
      return gagal(hasil.alasan, 422);
    }

    const dir = path.join(
      process.cwd(),
      "storage",
      "uploads",
      lama.mahasiswaId,
    );

    await mkdir(dir, { recursive: true });

    const data: Record<string, unknown> = {};

    for (const [nama, nilai] of Object.entries(bersih)) {
      const def = format[nama];

      if (def.questionType === "table_data") {
        data[nama] = barisTerisi(nilai);
      } else if (def.questionType !== "upload") {
        data[nama] =
          typeof nilai === "string" ? nilai.trim() : nilai;
      }
    }

    // Pertahankan file lama jika tidak diganti.
    for (const [nama, url] of dipertahankan) {
      data[nama] = url;
    }

    // Simpan file upload baru.
    for (const [nama, f] of berkas) {
      const ext = f.name.split(".").pop()!.toLowerCase();
      const namaDisk = `${randomUUID()}.${ext}`;
      const full = path.join(dir, namaDisk);

      await writeFile(full, Buffer.from(await f.arrayBuffer()));

      baru.push(full);
      data[nama] = `${prefix}${namaDisk}`;
    }

    // Perbarui prestasi dan hitung ulang rekap mahasiswa.
    const diperbarui = await prisma.$transaction(async (tx) => {
      const a = await tx.achievement.update({
        where: { id: lama.id },
        data: {
          poin: hasil.poin,
          identifierMonth: bulanAcuan(format, bersih, new Date()),
          data: data as object,
        },
        select: {
          id: true,
          poin: true,
        },
      });

      await recalculateAchievementSummary(tx, lama.mahasiswaId);

      return a;
    });

    // Hapus file lama yang sudah tidak digunakan.
    const masihDipakai = new Set(
      Object.values(data).filter(
        (v): v is string => typeof v === "string",
      ),
    );

    const yatim = Object.values(dataLama).filter(
      (v): v is string =>
        typeof v === "string" &&
        v.startsWith(prefix) &&
        !masihDipakai.has(v),
    );

    await Promise.all(
      yatim.map((v) =>
        unlink(path.join(dir, path.basename(v))).catch(
          (error: NodeJS.ErrnoException) => {
            if (error.code !== "ENOENT") {
              console.error("Gagal menghapus file lama:", error);
            }
          },
        ),
      ),
    );

    return NextResponse.json(
      {
        success: true,
        message: "Prestasi berhasil diperbarui.",
        data: diperbarui,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("PUT /api/achievements/[id] Error:", error);

    // Bersihkan file baru jika proses database gagal.
    await Promise.all(
      baru.map((f) => unlink(f).catch(() => undefined)),
    );

    return gagal("Gagal memperbarui prestasi.", 500);
  }
}
