import { NextResponse, type NextRequest } from "next/server";
import { MAHASISWA_SESSION_COOKIE } from "@/lib/mahasiswa-auth";

export async function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/", request.url));
  response.cookies.delete(MAHASISWA_SESSION_COOKIE);
  return response;
}
