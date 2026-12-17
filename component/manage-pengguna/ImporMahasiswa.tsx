
"use client";

import { useState } from "react";
import * as XLSX from "xlsx";

type HasilImpor = {
    berhasil: {
        nim: string;
        full_name: string;
        angkatan: string;
        password: string;
    }[];
    gagal: {
        baris: number;
        nim: string;
        alasan: string;
    }[];
    totalBerhasil: number;
    totalGagal: number;
};

export default function ImporMahasiswa({
    onSelesai,
}: {
    onSelesai: () => void;
}) {
    const [file, setFile] = useState<File | null>(null);
    const [proses, setProses] = useState(false);
    const [pesan, setPesan] = useState("");
    const [hasil, setHasil] = useState<HasilImpor | null>(null);

    function bukaDiExcel() {
        if (!file) return;

        const url = URL.createObjectURL(file);
        const link = document.createElement("a");

        link.href = url;
        link.download = file.name;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }


    async function impor() {
        if (!file) {
            setPesan("Pilih file Excel terlebih dahulu.");
            return;
        }

        setProses(true);
        setPesan("");
        setHasil(null);

        try {
            const form = new FormData();
            form.append("file", file);

            const res = await fetch("/api/admin/mahasiswa/import", {
                method: "POST",
                body: form,
                credentials: "same-origin",
            });

            const json = await res.json().catch(() => ({}));

            if (!res.ok || !json.data) {
                setPesan(json.error ?? "Impor gagal. Periksa kembali file Excel.");
                return;
            }

            const data = json.data;

            // Pastikan struktur respons API sesuai.
            if (!Array.isArray(data.berhasil) || !Array.isArray(data.gagal)) {
                setPesan("Format respons API tidak sesuai. Silakan periksa API impor.");
                return;
            }

            // Pastikan setiap mahasiswa berhasil memiliki password.
            const tanpaPassword = data.berhasil.filter(
                (m: { password?: string }) => !m.password
            );

            if (tanpaPassword.length > 0) {
                setPesan(
                    "Data berhasil diterima, tetapi terdapat mahasiswa tanpa password awal. Periksa respons API."
                );
                return;
            }

            setHasil(data);
            onSelesai();
        } catch {
            setPesan("Tidak dapat terhubung ke server. Silakan coba lagi.");
        } finally {
            setProses(false);
        }
    }



    function unduhKredensial() {
        if (!hasil || hasil.berhasil.length === 0) {
            setPesan("Tidak ada data mahasiswa berhasil untuk diunduh.");
            return;
        }

        const worksheet = XLSX.utils.json_to_sheet(
            hasil.berhasil.map((m) => ({
                NIM: m.nim,
                "Nama Lengkap": m.full_name,
                Angkatan: m.angkatan,
                "Password Awal": m.password,
            })),
        );

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Kredensial",
        );

        XLSX.writeFile(workbook, "kredensial-mahasiswa.xlsx");
    }


    function unduhLaporanGagal() {
        if (!hasil || hasil.gagal.length === 0) return;

        const worksheet = XLSX.utils.json_to_sheet(
            hasil.gagal.map((item) => ({
                "Nomor Baris": item.baris,
                NIM: item.nim,
                "Alasan Gagal": item.alasan,
            })),
        );

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Data Gagal",
        );

        XLSX.writeFile(workbook, "laporan-gagal-impor.xlsx");
    }



    return (
        <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="font-semibold text-slate-900">
                        Upload data Mahasiswa melalui Excel
                    </h2>

                    <p className="mt-1 text-sm text-slate-600">
                        Pilih file Excel (.xlsx atau .xls), maksimal 1000 mahasiswa
                        dan ukuran 20 MB.
                    </p>
                </div>

            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
                <label
                    htmlFor="file-excel-mahasiswa"
                    className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-[#082DBD] bg-white px-5 py-3 text-sm font-semibold text-[#082DBD] transition hover:bg-blue-50"
                >
                    + Pilih File Excel
                </label>

                <input
                    id="file-excel-mahasiswa"
                    type="file"
                    accept=".xlsx,.xls"
                    className="sr-only"
                    onChange={(e) => {
                        setFile(e.target.files?.[0] ?? null);
                        setHasil(null);
                        setPesan("");
                    }}
                />

                {file && (
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="max-w-xs truncate text-sm text-slate-700">
                            {file.name}
                        </span>

                        <button
                            type="button"
                            onClick={bukaDiExcel}
                            className="text-sm font-semibold text-blue-700 underline hover:text-blue-900"
                        >
                            Buka di Microsoft Excel
                        </button>
                    </div>
                )}
            </div>

            <button
                type="button"
                onClick={impor}
                disabled={!file || proses}
                className="mt-4 block rounded-xl bg-[#082DBD] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {proses ? "Memproses..." : "Upload dan Impor"}
            </button>

            {pesan && (
                <div
                    role="alert"
                    className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    <span className="mr-2 font-bold">✕</span>
                    {pesan}
                </div>
            )}

            {hasil && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                    <h3 className="font-semibold text-slate-900">
                        Hasil Impor Mahasiswa
                    </h3>

                    <div className="mt-3 flex flex-wrap gap-3">
                        <div className="rounded-lg bg-green-50 p-3">
                            <p className="text-xl font-bold text-green-700">
                                {hasil.totalBerhasil}
                            </p>
                            <p className="text-xs text-green-700">Berhasil</p>
                        </div>

                        <div className="rounded-lg bg-red-50 p-3">
                            <p className="text-xl font-bold text-red-700">
                                {hasil.totalGagal}
                            </p>
                            <p className="text-xs text-red-700">Gagal</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={unduhKredensial}
                        disabled={hasil.totalBerhasil === 0}
                        className="mt-4 inline-flex items-center justify-center rounded-xl border border-[#082DBD] bg-white px-5 py-2.5 text-sm font-semibold text-[#082DBD] transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Download Kredensial Mahasiswa
                    </button>

                    {hasil.gagal.length > 0 && (
                        <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-4">
                            <div className="flex items-start gap-3">
                                <div className="rounded-lg bg-red-100 p-2">
                                    <span className="text-red-600">!</span>
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold text-red-800">
                                        Terdapat {hasil.totalGagal} data yang gagal diimpor
                                    </p>

                                    <p className="mt-1 text-sm text-red-700">
                                        Beberapa data tidak dapat diproses. Unduh laporan
                                        untuk melihat nomor baris, NIM, dan alasan kegagalan.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={unduhLaporanGagal}
                                        className="mt-3 inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                                    >
                                        <span>↓</span>
                                        Download Laporan Kegagalan
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            )}
        </div>
    );
}
