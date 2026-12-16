import type { NextRequest } from "next/server";
import { adminApiGuard } from "@/lib/admin-guard";
import { kataKunci, validasiMahasiswa } from "@/lib/pengguna/validasi";
import { bacaJson, gagal, intParam, ok, tanganiError } from "@/lib/pengguna/http";
import { buatMahasiswa, daftarMahasiswa } from "@/lib/services/penggunaService";

// GET /api/admin/mahasiswa?q=...&page=1&limit=10
export async function GET(request: NextRequest) {
  const tolak = await adminApiGuard();
  if (tolak) return tolak;

  const sp = request.nextUrl.searchParams;
  const kata = kataKunci(sp.get("q"));
  const page = intParam(sp.get("page"), 1);
  const limit = intParam(sp.get("limit"), 10);

  try {
    return ok(await daftarMahasiswa({ kata, page, limit }));
  } catch (e) {
    return tanganiError(e, "GET /api/admin/mahasiswa");
  }
}

// POST /api/admin/mahasiswa   { nim, full_name, angkatan, password }
export async function POST(request: NextRequest) {
  const tolak = await adminApiGuard();
  if (tolak) return tolak;

  const body = await bacaJson(request);
  if (body === null) return gagal("Format data tidak valid.", 400);

  const v = validasiMahasiswa(body, "baru");
  if (!v.ok) return gagal("Data belum valid.", 422, v.errors);

  try {
    return ok(await buatMahasiswa(v.data), 201, "Mahasiswa ditambahkan.");
  } catch (e) {
    return tanganiError(e, "POST /api/admin/mahasiswa");
  }
}
