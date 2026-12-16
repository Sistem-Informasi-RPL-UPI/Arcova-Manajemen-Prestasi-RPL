import type { NextRequest } from "next/server";
import { adminApiGuard } from "@/lib/admin-guard";
import { validasiDosen } from "@/lib/pengguna/validasi";
import { bacaJson, gagal, ok, tanganiError } from "@/lib/pengguna/http";
import { hapusDosen, ubahDosen } from "@/lib/services/penggunaService";

type Ctx = { params: Promise<{ id: string }> };

// PUT /api/admin/dosen/[id]   { nip, full_name }
export async function PUT(request: NextRequest, { params }: Ctx) {
  const tolak = await adminApiGuard();
  if (tolak) return tolak;

  const { id } = await params;
  const body = await bacaJson(request);
  if (body === null) return gagal("Format data tidak valid.", 400);

  const v = validasiDosen(body);
  if (!v.ok) return gagal("Data belum valid.", 422, v.errors);

  try {
    return ok(await ubahDosen(id, v.data), 200, "Data dosen diperbarui.");
  } catch (e) {
    return tanganiError(e, "PUT /api/admin/dosen/[id]");
  }
}

// DELETE /api/admin/dosen/[id]
export async function DELETE(_request: NextRequest, { params }: Ctx) {
  const tolak = await adminApiGuard();
  if (tolak) return tolak;

  const { id } = await params;
  try {
    await hapusDosen(id);
    return ok({ deletedId: id }, 200, "Dosen dihapus.");
  } catch (e) {
    return tanganiError(e, "DELETE /api/admin/dosen/[id]");
  }
}
