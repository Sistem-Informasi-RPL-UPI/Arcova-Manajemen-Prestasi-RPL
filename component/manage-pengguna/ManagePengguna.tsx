
"use client";

import { useEffect, useState } from "react";
import { InlineRowsSkeleton } from "../Skeletons";
import {
  validasiDosen,
  validasiMahasiswa,
  type Errors,
} from "@/lib/pengguna/validasi";
import ImporMahasiswa from "./ImporMahasiswa";

export type Jenis = "mahasiswa" | "dosen";

interface Baris {
  id: string;
  full_name: string;
  nim?: string;
  angkatan?: string;
  poins?: number;
  totalPrestasi?: number;
  nip?: string;
}

const CFG = {
  mahasiswa: {
    judul: "Manajemen Mahasiswa",
    tambah: "Tambah Mahasiswa",
    cari: "Cari nama atau NIM...",
    kunci: "NIM",
  },
  dosen: {
    judul: "Manajemen Dosen",
    tambah: "Tambah Dosen",
    cari: "Cari nama atau NIP...",
    kunci: "NIP",
  },
} as const;

const UKURAN = 10;

const inputCls =
  "w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200";

// ------------------------------------------------------------
// MODAL TAMBAH / UBAH
// ------------------------------------------------------------

function FormModal({
  jenis,
  awal,
  onClose,
  onSaved,
}: {
  jenis: Jenis;
  awal: Baris | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const edit = awal !== null;

  const [nilai, setNilai] = useState({
    kunci: (jenis === "mahasiswa" ? awal?.nim : awal?.nip) ?? "",
    full_name: awal?.full_name ?? "",
    angkatan: awal?.angkatan ?? "",
    password: "",
  });

  const [errors, setErrors] = useState<Errors>({});
  const [umum, setUmum] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !menyimpan) onClose();
    }

    document.addEventListener("keydown", onKey);

    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, menyimpan]);

  function ubah(k: keyof typeof nilai, v: string) {
    setNilai((s) => {
      const baru = { ...s, [k]: v };

      if (
        jenis === "mahasiswa" &&
        k === "kunci" &&
        !s.angkatan &&
        /^\d{2}/.test(v)
      ) {
        baru.angkatan = `20${v.slice(0, 2)}`;
      }

      return baru;
    });

    setErrors((e) => ({
      ...e,
      [k === "kunci"
        ? jenis === "mahasiswa"
          ? "nim"
          : "nip"
        : k]: "",
    }));
  }

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setUmum("");

    const body =
      jenis === "mahasiswa"
        ? {
            nim: nilai.kunci,
            full_name: nilai.full_name,
            angkatan: nilai.angkatan,
            password: nilai.password,
          }
        : {
            nip: nilai.kunci,
            full_name: nilai.full_name,
          };

    const cek =
      jenis === "mahasiswa"
        ? validasiMahasiswa(body, edit ? "ubah" : "baru")
        : validasiDosen(body);

    if (!cek.ok) {
      setErrors(cek.errors);
      return;
    }

    setMenyimpan(true);

    try {
      const res = await fetch(
        edit
          ? `/api/admin/${jenis}/${awal.id}`
          : `/api/admin/${jenis}`,
        {
          method: edit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );

      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        errors?: Errors;
      };

      if (!res.ok) {
        setErrors(json.errors ?? {});
        setUmum(
          json.errors ? "" : json.error ?? "Gagal menyimpan data.",
        );
        return;
      }

      onSaved();
    } catch {
      setUmum("Tidak bisa terhubung ke server.");
    } finally {
      setMenyimpan(false);
    }
  }

  const keyError = errors[jenis === "mahasiswa" ? "nim" : "nip"];
  const idKey = jenis === "mahasiswa" ? "nim" : "nip";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 px-4 py-6 backdrop-blur-sm"
      onClick={() => !menyimpan && onClose()}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="form-judul"
        noValidate
        onSubmit={simpan}
        onClick={(e) => e.stopPropagation()}
        className="max-h-full w-full max-w-md overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl"
      >
        <h2 id="form-judul" className="text-xl font-bold text-slate-900">
          {edit ? "Ubah" : "Tambah"}{" "}
          {jenis === "mahasiswa" ? "Mahasiswa" : "Dosen"}
        </h2>

        <div className="mt-5 space-y-4">
          <div>
            <label
              htmlFor={idKey}
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              {CFG[jenis].kunci}
            </label>

            <input
              id={idKey}
              autoFocus
              inputMode="numeric"
              maxLength={jenis === "dosen" ? 18 : 10}
              value={nilai.kunci}
              onChange={(e) => ubah("kunci", e.target.value)}
              aria-invalid={!!keyError}
              aria-describedby={keyError ? `${idKey}-err` : undefined}
              className={`${inputCls} ${
                keyError ? "border-red-400" : "border-slate-200"
              }`}
            />

            {keyError && (
              <p id={`${idKey}-err`} className="mt-1 text-xs text-red-600">
                {keyError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="full_name"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Nama lengkap
            </label>

            <input
              id="full_name"
              maxLength={100}
              value={nilai.full_name}
              onChange={(e) => ubah("full_name", e.target.value)}
              aria-invalid={!!errors.full_name}
              aria-describedby={
                errors.full_name ? "full_name-err" : undefined
              }
              className={`${inputCls} ${
                errors.full_name ? "border-red-400" : "border-slate-200"
              }`}
            />

            {errors.full_name && (
              <p id="full_name-err" className="mt-1 text-xs text-red-600">
                {errors.full_name}
              </p>
            )}
          </div>

          {jenis === "mahasiswa" && (
            <>
              <div>
                <label
                  htmlFor="angkatan"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Angkatan
                </label>

                <input
                  id="angkatan"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="2024"
                  value={nilai.angkatan}
                  onChange={(e) => ubah("angkatan", e.target.value)}
                  aria-invalid={!!errors.angkatan}
                  aria-describedby={
                    errors.angkatan ? "angkatan-err" : undefined
                  }
                  className={`${inputCls} ${
                    errors.angkatan
                      ? "border-red-400"
                      : "border-slate-200"
                  }`}
                />

                {errors.angkatan && (
                  <p
                    id="angkatan-err"
                    className="mt-1 text-xs text-red-600"
                  >
                    {errors.angkatan}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Kata sandi
                  {edit && (
                    <span className="font-normal text-slate-400">
                      {" "}
                      (kosongkan jika tidak diubah)
                    </span>
                  )}
                </label>

                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  maxLength={100}
                  value={nilai.password}
                  onChange={(e) => ubah("password", e.target.value)}
                  aria-invalid={!!errors.password}
                  aria-describedby={
                    errors.password ? "password-err" : undefined
                  }
                  className={`${inputCls} ${
                    errors.password
                      ? "border-red-400"
                      : "border-slate-200"
                  }`}
                />

                {errors.password && (
                  <p
                    id="password-err"
                    className="mt-1 text-xs text-red-600"
                  >
                    {errors.password}
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        {umum && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700"
          >
            {umum}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={menyimpan}
            className="rounded-full border border-slate-200 px-6 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Batal
          </button>

          <button
            type="submit"
            disabled={menyimpan}
            className="rounded-full bg-[#082DBD] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
          >
            {menyimpan ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ------------------------------------------------------------
// MODAL HAPUS
// ------------------------------------------------------------

function HapusModal({
  jenis,
  target,
  onClose,
  onDeleted,
}: {
  jenis: Jenis;
  target: Baris;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !proses) onClose();
    }

    document.addEventListener("keydown", onKey);

    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, proses]);

  async function hapus() {
    setProses(true);
    setGalat("");

    try {
      const res = await fetch(`/api/admin/${jenis}/${target.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const json = (await res.json().catch(() => ({}))) as {
          error?: string;
        };

        setGalat(json.error ?? "Gagal menghapus.");
        return;
      }

      onDeleted();
    } catch {
      setGalat("Tidak bisa terhubung ke server.");
    } finally {
      setProses(false);
    }
  }

  const ada = (target.totalPrestasi ?? 0) > 0;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 px-4 py-6 backdrop-blur-sm"
      onClick={() => !proses && onClose()}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="hapus-judul"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-2xl"
      >
        <h2 id="hapus-judul" className="text-xl font-bold text-slate-900">
          Hapus {jenis === "mahasiswa" ? "Mahasiswa" : "Dosen"}?
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Kamu akan menghapus{" "}
          <strong className="font-semibold text-slate-800">
            &ldquo;{target.full_name}&rdquo;
          </strong>
          . Tindakan ini tidak bisa dibatalkan.
        </p>

        {jenis === "mahasiswa" && ada && (
          <p className="mt-3 rounded-xl bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
            {target.totalPrestasi} prestasi beserta file unggahannya juga
            ikut terhapus.
          </p>
        )}

        {galat && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {galat}
          </p>
        )}

        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={proses}
            className="rounded-full border border-slate-200 px-6 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={hapus}
            disabled={proses}
            className="rounded-full bg-red-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
          >
            {proses ? "Menghapus..." : "Ya, Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------
// HALAMAN MANAJEMEN PENGGUNA
// ------------------------------------------------------------

interface Muat {
  kunci: string;
  items: Baris[];
  total: number;
  galat?: string;
}

export default function ManagePengguna({
  jenis,
}: {
  jenis: Jenis;
}) {
  const cfg = CFG[jenis];

  const [ketik, setKetik] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [segarkan, setSegarkan] = useState(0);
  const [muat, setMuat] = useState<Muat | null>(null);
  const [form, setForm] = useState<{ awal: Baris | null } | null>(null);
  const [hapus, setHapus] = useState<Baris | null>(null);
  const [tampilkanImpor, setTampilkanImpor] = useState(false);

  const mhs = jenis === "mahasiswa";

  // Pencarian dengan jeda 300 ms.
  useEffect(() => {
    const t = setTimeout(() => {
      setQ(ketik.trim());
      setPage(1);
    }, 300);

    return () => clearTimeout(t);
  }, [ketik]);

  const kunci = `${jenis}|${q}|${page}|${segarkan}`;

  // Memuat data mahasiswa atau dosen.
  useEffect(() => {
    let batal = false;

    const params = new URLSearchParams({
      page: String(page),
      limit: String(UKURAN),
    });

    if (q) params.set("q", q);

    fetch(`/api/admin/${jenis}?${params}`)
      .then(async (res) => {
        const json = (await res.json().catch(() => ({}))) as {
          data?: {
            items: Baris[];
            total: number;
          };
          error?: string;
        };

        if (batal) return;

        if (!res.ok || !json.data) {
          setMuat({
            kunci,
            items: [],
            total: 0,
            galat: json.error ?? "Gagal memuat data.",
          });
        } else {
          setMuat({
            kunci,
            items: json.data.items,
            total: json.data.total,
          });
        }
      })
      .catch(() => {
        if (!batal) {
          setMuat({
            kunci,
            items: [],
            total: 0,
            galat: "Tidak bisa terhubung ke server.",
          });
        }
      });

    return () => {
      batal = true;
    };
  }, [jenis, q, page, segarkan, kunci]);

  const memuat = muat?.kunci !== kunci;
  const total = muat?.total ?? 0;
  const jumlahHalaman = Math.max(1, Math.ceil(total / UKURAN));
  const items = muat?.items ?? [];
  const dari = total === 0 ? 0 : (page - 1) * UKURAN + 1;
  const sampai = Math.min(page * UKURAN, total);

  return (
    <div className="min-h-screen bg-[#F2F7FF] px-5 py-7 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1440px]">

        {/* HEADER DAN TOMBOL */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
            {cfg.judul}
          </h1>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setForm({ awal: null })}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#082DBD] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-blue-800"
            >
              <span className="text-xl leading-none">+</span>
              {cfg.tambah}
            </button>

            {mhs && (
              <button
                type="button"
                onClick={() => setTampilkanImpor((prev) => !prev)}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#082DBD] bg-white px-5 py-3 text-sm font-semibold text-[#082DBD] transition hover:bg-blue-50"
              >
                <span>📄</span>
                {tampilkanImpor ? "Tutup Upload Data" : "Upload Data"}
              </button>
            )}
          </div>
        </div>

        {/* PANEL IMPOR EXCEL */}
        {mhs && tampilkanImpor && (
          <ImporMahasiswa
            onSelesai={() => {
              setSegarkan((n) => n + 1);
            }}
          />
        )}

        {/* TABEL DATA */}
        <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm">
          <label htmlFor="cari-pengguna" className="sr-only">
            {cfg.cari}
          </label>

          <input
            id="cari-pengguna"
            type="search"
            value={ketik}
            onChange={(e) => setKetik(e.target.value)}
            placeholder={cfg.cari}
            className={`${inputCls} max-w-md border-slate-200`}
          />

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <th scope="col" className="px-3 py-3 font-semibold">
                    {cfg.kunci}
                  </th>

                  <th scope="col" className="px-3 py-3 font-semibold">
                    Nama
                  </th>

                  {mhs && (
                    <>
                      <th scope="col" className="px-3 py-3 font-semibold">
                        Angkatan
                      </th>

                      <th scope="col" className="px-3 py-3 text-right font-semibold">
                        Poin
                      </th>

                      <th scope="col" className="px-3 py-3 text-right font-semibold">
                        Prestasi
                      </th>
                    </>
                  )}

                  <th scope="col" className="px-3 py-3 text-right font-semibold">
                    Aksi
                  </th>
                </tr>
              </thead>

              <tbody className={memuat ? "opacity-50" : ""}>
                {items.map((b) => (
                  <tr
                    key={b.id}
                    className="border-b border-slate-100 last:border-0"
                  >
                    <td className="px-3 py-3 tabular-nums text-slate-700">
                      {mhs ? b.nim : b.nip}
                    </td>

                    <td className="px-3 py-3 font-medium text-slate-900">
                      {b.full_name}
                    </td>

                    {mhs && (
                      <>
                        <td className="px-3 py-3 text-slate-600">
                          {b.angkatan}
                        </td>

                        <td className="px-3 py-3 text-right text-slate-600">
                          {b.poins}
                        </td>

                        <td className="px-3 py-3 text-right text-slate-600">
                          {b.totalPrestasi}
                        </td>
                      </>
                    )}

                    <td className="px-3 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setForm({ awal: b })}
                          aria-label={`Ubah ${b.full_name}`}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          Ubah
                        </button>

                        <button
                          type="button"
                          onClick={() => setHapus(b)}
                          aria-label={`Hapus ${b.full_name}`}
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {muat?.galat && !memuat && (
              <p
                role="alert"
                className="py-10 text-center text-sm text-red-600"
              >
                {muat.galat}
              </p>
            )}

            {!muat?.galat && !memuat && items.length === 0 && (
              <p className="py-10 text-center text-sm text-slate-500">
                {q
                  ? `Tidak ada data yang cocok dengan “${q}”.`
                  : "Belum ada data."}
              </p>
            )}

            {memuat && items.length === 0 && (
              <InlineRowsSkeleton rows={5} />
            )}
          </div>

          {/* PAGINATION */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
            <span aria-live="polite">
              {total > 0
                ? `Menampilkan ${dari}–${sampai} dari ${total}`
                : ""}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
              >
                Sebelumnya
              </button>

              <span>
                {page} / {jumlahHalaman}
              </span>

              <button
                type="button"
                onClick={() =>
                  setPage((p) => Math.min(jumlahHalaman, p + 1))
                }
                disabled={page >= jumlahHalaman}
                className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
              >
                Berikutnya
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL TAMBAH / UBAH */}
      {form && (
        <FormModal
          jenis={jenis}
          awal={form.awal}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            setSegarkan((n) => n + 1);
          }}
        />
      )}

      {/* MODAL HAPUS */}
      {hapus && (
        <HapusModal
          jenis={jenis}
          target={hapus}
          onClose={() => setHapus(null)}
          onDeleted={() => {
            if (items.length === 1 && page > 1) {
              setPage((p) => p - 1);
            }

            setHapus(null);
            setSegarkan((n) => n + 1);
          }}
        />
      )}
    </div>
  );
}
