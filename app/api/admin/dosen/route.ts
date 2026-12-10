import type { NextRequest } from "next/server";
import { adminApiGuard } from "@/lib/admin-guard";
import { kataKunci, validasiDosen } from "@/lib/pengguna/validasi";
import {
  bacaJson,
  gagal,
  intParam,
  ok,
  tanganiError,
} from "@/lib/pengguna/http";
import { buatDosen, daftarDosen } from "@/lib/services/penggunaService";

// GET /api/admin/dosen?q=&page=&limit=   (khusus admin)
export async function GET(request: NextRequest) {
  const tolak = await adminApiGuard();
  if (tolak) return tolak;
  try {
    const sp = request.nextUrl.searchParams;
    return ok(
      await daftarDosen({
        kata: kataKunci(sp.get("q")),
        page: intParam(sp.get("page"), 1),
        limit: intParam(sp.get("limit"), 10),
      }),
    );
  } catch (e) {
    return tanganiError(e, "GET /api/admin/dosen");
  }
}

// POST /api/admin/dosen   { nip, full_name }
export async function POST(request: NextRequest) {
  const tolak = await adminApiGuard();
  if (tolak) return tolak;

  const body = await bacaJson(request);
  if (body === null) return gagal("Format data tidak valid.", 400);

  const v = validasiDosen(body);
  if (!v.ok) return gagal("Data belum valid.", 422, v.errors);

  try {
    return ok(await buatDosen(v.data), 201, "Dosen berhasil ditambahkan.");
  } catch (e) {
    return tanganiError(e, "POST /api/admin/dosen");
  }
}
