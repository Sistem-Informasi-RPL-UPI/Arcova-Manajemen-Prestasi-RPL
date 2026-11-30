import { NextResponse } from "next/server";
import { getDashboardData } from "@/lib/services/dashboardService";
import { getCurrentNim } from "@/lib/auth-stub";
import type { ApiResponse } from "@/types/user";
import type { DashboardData } from "@/types/dashboard";

// GET /api/dashboard
// Data milik mahasiswa yang sedang login. NIM diambil dari sesi, BUKAN dari URL.
export async function GET(): Promise<NextResponse<ApiResponse<DashboardData>>> {
  try {
    const data = await getDashboardData({ nim: getCurrentNim() });
    if (!data) {
      return NextResponse.json(
        { success: false, error: "Data mahasiswa tidak ditemukan." },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    console.error("GET /api/dashboard Error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal mengambil data dashboard." },
      { status: 500 },
    );
  }
}
