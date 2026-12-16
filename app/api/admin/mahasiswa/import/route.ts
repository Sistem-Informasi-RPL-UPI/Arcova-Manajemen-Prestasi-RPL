
import { randomBytes } from "node:crypto";
import * as XLSX from "xlsx";
import type { NextRequest } from "next/server";

import { adminApiGuard } from "@/lib/admin-guard";
import { gagal, ok, tanganiError } from "@/lib/pengguna/http";
import { validasiMahasiswa } from "@/lib/pengguna/validasi";
import { prisma } from "@/lib/prisma";
import { hashMahasiswaPassword } from "@/lib/mahasiswa-auth";

export const runtime = "nodejs";

function passwordAcak() {
    return randomBytes(12).toString("base64url");
}

function kodeError(e: unknown) {
    if (typeof e === "object" && e !== null && "code" in e) {
        return (e as { code?: string }).code;
    }
    return undefined;
}

function normalisasiHeader(value: unknown) {
    return String(value ?? "")
        .trim()
        .toLowerCase()
        .replace(/[\s_-]+/g, "");
}

export async function POST(request: NextRequest) {
    const tolak = await adminApiGuard();
    if (tolak) return tolak;

    try {
        const form = await request.formData();
        const file = form.get("file");

        if (!(file instanceof File)) {
            return gagal("File Excel belum dipilih.", 400);
        }

        if (!/\.(xlsx|xls)$/i.test(file.name)) {
            return gagal("File harus berformat .xlsx atau .xls.", 400);
        }

        if (file.size > 20 * 1024 * 1024) {
            return gagal("Ukuran file maksimal 20 MB.", 400);
        }

        const workbook = XLSX.read(await file.arrayBuffer(), {
            type: "array",
        });

        const sheet = workbook.Sheets[workbook.SheetNames[0]];

        if (!sheet) {
            return gagal("Sheet Excel tidak ditemukan.", 400);
        }

        const data = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
            header: 1,
            defval: "",
            raw: false,
        });

        if (data.length < 2) {
            return gagal("Excel belum memiliki data mahasiswa.", 400);
        }

        // Membaca dan memetakan nama kolom Excel.
        const headers = data[0].map(normalisasiHeader);

        const kolomNim = headers.indexOf("nim");
        const kolomNama = headers.indexOf("namalengkap");
        const kolomAngkatan = headers.indexOf("angkatan");

        const kolomKurang: string[] = [];

        if (kolomNim === -1) kolomKurang.push("NIM");
        if (kolomNama === -1) kolomKurang.push("Nama Lengkap");
        if (kolomAngkatan === -1) kolomKurang.push("Angkatan");

if (kolomKurang.length > 0) {
    return gagal(
        `Format Excel tidak sesuai. Kolom yang belum ditemukan: ${kolomKurang.join(", ")}.`,
        400,
    );
}

        // Mengambil data dan melewati baris yang seluruh kolomnya kosong.
        const rows = data
            .slice(1)
            .map((row, index) => ({
                baris: index + 2,
                nim: String(row[kolomNim] ?? "").trim(),
                full_name: String(row[kolomNama] ?? "").trim(),
                angkatan: String(row[kolomAngkatan] ?? "").trim(),
            }))
            .filter(
                (row) =>
                    row.nim !== "" ||
                    row.full_name !== "" ||
                    row.angkatan !== "",
            );

        if (rows.length === 0) {
            return gagal("Belum ada data mahasiswa untuk diimpor.", 400);
        }

        if (rows.length > 1000) {
            return gagal("Maksimal 1000 mahasiswa dalam satu kali impor.", 400);
        }

        const berhasil: Array<{
            nim: string;
            full_name: string;
            angkatan: string;
            password: string;
        }> = [];

        const gagalImport: Array<{
            baris: number;
            nim: string;
            alasan: string;
        }> = [];

        for (const row of rows) {
            const password = passwordAcak();

            const validasi = validasiMahasiswa(
                {
                    nim: row.nim,
                    full_name: row.full_name,
                    angkatan: row.angkatan,
                    password,
                },
                "baru",
            );

            if (!validasi.ok) {
                gagalImport.push({
                    baris: row.baris,
                    nim: row.nim || "-",
                    alasan: Object.values(validasi.errors).join(" "),
                });
                continue;
            }

            try {
                await prisma.$transaction(async (tx) => {
                    const mahasiswa = await tx.mahasiswa.create({
                        data: {
                            nim: validasi.data.nim,
                            full_name: validasi.data.full_name,
                            angkatan: validasi.data.angkatan,
                            password: hashMahasiswaPassword(password),
                        },
                    });

                    await tx.mahasiswaExtend.create({
                        data: {
                            id: mahasiswa.id,
                            nim: mahasiswa.nim,
                        },
                    });
                });

                berhasil.push({
                    nim: validasi.data.nim,
                    full_name: validasi.data.full_name,
                    angkatan: validasi.data.angkatan,
                    password,
                });
            } catch (e) {
                if (kodeError(e) === "P2002") {
                    gagalImport.push({
                        baris: row.baris,
                        nim: validasi.data.nim,
                        alasan: "NIM sudah terdaftar.",
                    });
                } else {
                    gagalImport.push({
                        baris: row.baris,
                        nim: validasi.data.nim,
                        alasan: "Gagal menyimpan data mahasiswa.",
                    });
                }
            }
        }

        return ok(
            {
                berhasil,
                gagal: gagalImport,
                totalBerhasil: berhasil.length,
                totalGagal: gagalImport.length,
            },
            200,
            "Proses impor selesai.",
        );
    } catch (e) {
        return tanganiError(e, "POST /api/admin/mahasiswa/import");
    }
}
