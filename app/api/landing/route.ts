import { NextResponse } from "next/server";
import { getLandingData } from "@/lib/services/landingService";
import type { ApiResponse } from "@/types/user";
import type { LandingData } from "@/types/landing";

// GET /api/landing  (publik: Top 10 dan info lomba)
// Catatan: JANGAN pakai `export const dynamic` (tidak kompatibel dengan cacheComponents).
export async function GET(): Promise<NextResponse<ApiResponse<LandingData>>> {
  try {
    const data = await getLandingData();
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    console.error("GET /api/landing Error:", error);
    return NextResponse.json(
      { success: false, error: "Gagal mengambil data landing page." },
      { status: 500 },
    );
  }
}
