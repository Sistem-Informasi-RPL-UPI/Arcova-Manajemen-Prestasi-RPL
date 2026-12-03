import type { NextRequest } from "next/server";
import { adminApiGuard } from "@/lib/admin-guard";
import { kataKunci, validasiMahasiswa } from "@/lib/pengguna/validasi";
import { bacaJson, gagal, intParam, ok, tanganiError } from "@/lib/pengguna/http";
import { buatMahasiswa, daftarMahasiswa } from "@/lib/services/penggunaService";

// GET /api/admin/mahasiswa?q=&page=&limit=   (khusus admin)
export async function GET(request: NextRequest) {
  const tolak = await adminApiGuard();
  if (tolak) return tolak;
  try {
    const sp = request.nextUrl.searchParams;
    return ok(
      await daftarMahasiswa({
        kata: kataKunci(sp.get("q")),
        page: intParam(sp.get("page"), 1),
        limit: intParam(sp.get("limit"), 10),
      }),
    );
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
    return ok(await buatMahasiswa(v.data), 201, "Mahasiswa berhasil ditambahkan.");
  } catch (e) {
    return tanganiError(e, "POST /api/admin/mahasiswa");
  }
}
