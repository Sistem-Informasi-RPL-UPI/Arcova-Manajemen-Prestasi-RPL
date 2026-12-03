import type { NextRequest } from "next/server";
import { adminApiGuard } from "@/lib/admin-guard";
import { validasiMahasiswa } from "@/lib/pengguna/validasi";
import { bacaJson, gagal, ok, tanganiError } from "@/lib/pengguna/http";
import { hapusMahasiswa, ubahMahasiswa } from "@/lib/services/penggunaService";

type Ctx = { params: Promise<{ id: string }> };

// PUT /api/admin/mahasiswa/[id]   { nim, full_name, angkatan, password? }  (password kosong = tidak diubah)
export async function PUT(request: NextRequest, { params }: Ctx) {
  const tolak = await adminApiGuard();
  if (tolak) return tolak;

  const { id } = await params;
  const body = await bacaJson(request);
  if (body === null) return gagal("Format data tidak valid.", 400);

  const v = validasiMahasiswa(body, "ubah");
  if (!v.ok) return gagal("Data belum valid.", 422, v.errors);

  try {
    return ok(await ubahMahasiswa(id, v.data), 200, "Data mahasiswa diperbarui.");
  } catch (e) {
    return tanganiError(e, "PUT /api/admin/mahasiswa/[id]");
  }
}

// DELETE /api/admin/mahasiswa/[id]   (prestasi + file unggahannya ikut terhapus)
export async function DELETE(_request: NextRequest, { params }: Ctx) {
  const tolak = await adminApiGuard();
  if (tolak) return tolak;

  const { id } = await params;
  try {
    await hapusMahasiswa(id);
    return ok({ deletedId: id }, 200, "Mahasiswa dihapus.");
  } catch (e) {
    return tanganiError(e, "DELETE /api/admin/mahasiswa/[id]");
  }
}
