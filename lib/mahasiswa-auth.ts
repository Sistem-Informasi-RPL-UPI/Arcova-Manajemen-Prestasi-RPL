import { scryptSync, randomBytes, timingSafeEqual } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";

export const MAHASISWA_SESSION_COOKIE = "mahasiswa_session";
export const MAHASISWA_SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 hari
export const MAHASISWA_TOKEN_ISSUER = "arcova-local";
export const MAHASISWA_TOKEN_AUDIENCE = "arcova-web";

export interface MahasiswaSessionPayload {
  sub: string;
  nim: string;
  full_name: string;
  angkatan: string;
  role: "Mahasiswa";
  exp?: number;
}

/**
 * Mengambil secret dari `SESSION_SECRET` (sama seperti mekanisme di `lib/sso.ts`),
 * namun diturunkan menggunakan SHA-256 dengan prefix khusus aplikasi lokal agar
 * kunci dan token tidak pernah sama dengan token SSO.
 */
async function getMahasiswaSecretKey(): Promise<Uint8Array> {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret) {
    throw new Error(
      "Variabel environment SESSION_SECRET belum diatur pada server."
    );
  }

  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`arcova-mahasiswa-jwt:${secret}`)
  );
  return new Uint8Array(digest);
}

/**
 * Memverifikasi password mahasiswa terhadap hash `scrypt$<salt>$<hex>`
 * menggunakan perbandingan constant-time (`timingSafeEqual`).
 */
export function verifyMahasiswaPassword(
  inputPassword: string,
  storedPassword: string
): boolean {
  if (!storedPassword.startsWith("scrypt$")) {
    return false;
  }

  const parts = storedPassword.split("$");
  if (parts.length !== 3) return false;

  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  const derived = scryptSync(inputPassword, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;

  return timingSafeEqual(derived, expected);
}

export async function signMahasiswaSession(
  claims: Omit<MahasiswaSessionPayload, "exp">,
  maxAgeSeconds = MAHASISWA_SESSION_MAX_AGE
): Promise<string> {
  const secretKey = await getMahasiswaSecretKey();

  return new SignJWT({
    sub: claims.sub,
    nim: claims.nim,
    full_name: claims.full_name,
    angkatan: claims.angkatan,
    role: claims.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(MAHASISWA_TOKEN_ISSUER)
    .setAudience(MAHASISWA_TOKEN_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${maxAgeSeconds}s`)
    .sign(secretKey);
}

export async function verifyMahasiswaSession(
  token: string
): Promise<MahasiswaSessionPayload | null> {
  const secretKey = await getMahasiswaSecretKey();
  try {
    const { payload } = await jwtVerify<MahasiswaSessionPayload>(
      token,
      secretKey,
      {
        algorithms: ["HS256"],
        issuer: MAHASISWA_TOKEN_ISSUER,
        audience: MAHASISWA_TOKEN_AUDIENCE,
      }
    );
    return payload;
  } catch {
    return null;
  }
}

export function hashMahasiswaPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}