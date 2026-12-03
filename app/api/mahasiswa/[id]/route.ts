import { NextResponse } from "next/server";
import { getDashboardData } from "@/lib/services/dashboardService";
import type { ApiResponse } from "@/types/user";
import type { DashboardData } from "@/types/dashboard";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// GET /api/mahasiswa/<id profil>  (publik, tanpa login)
// <id profil> = UUID acak, bukan NIM, jadi tidak bisa ditebak/di-enumerasi.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse<ApiResponse<DashboardData>>> {
  const { id } = await params;
  if (!UUID.test(id)) {
    return NextResponse.json(
      { success: false, error: "Profil tidak ditemukan." },
      { status: 404 },
    );
  }
  try {
    const data = await getDashboardData({ profileId: id });
    if (!data) {
      return NextResponse.json(
        { success: false, error: "Profil tidak ditemukan." },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    console.error("GET /api/mahasiswa/[id] Error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal mengambil data profil." },
      { status: 500 },
    );
  }
}
