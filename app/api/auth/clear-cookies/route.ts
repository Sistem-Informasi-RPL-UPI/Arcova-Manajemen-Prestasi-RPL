import { NextResponse } from "next/server";
import { MAHASISWA_SESSION_COOKIE } from "@/lib/mahasiswa-auth";
import {
  SSO_REFRESH_COOKIE,
  SSO_SESSION_COOKIE,
  SSO_TX_COOKIE,
} from "@/lib/sso";

export async function POST() {
  const response = NextResponse.json(
    {
      success: true,
      message: "Data cookie sesi berhasil dibersihkan. Silakan coba masuk kembali.",
    },
    { status: 200 }
  );

  response.cookies.delete(MAHASISWA_SESSION_COOKIE);
  response.cookies.delete(SSO_SESSION_COOKIE);
  response.cookies.delete(SSO_REFRESH_COOKIE);
  response.cookies.delete(SSO_TX_COOKIE);

  return response;
}
