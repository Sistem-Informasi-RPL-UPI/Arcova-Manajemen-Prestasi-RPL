/** Helper kecil khusus peta data Prisma -> input aggregate. */

/** NIM UPI: 2 digit pertama = tahun masuk (2409812 -> 2024). */
export function angkatanDariNim(nim: string): number {
  const dua = Number(nim.slice(0, 2));
  return Number.isInteger(dua) && dua > 0 ? 2000 + dua : 0;
}

/** Tanggal "YYYY-MM-DD" dalam zona Asia/Jakarta. */
export function tanggalJakarta(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export function tahunJakartaSekarang(): number {
  return Number(tanggalJakarta(new Date()).slice(0, 4));
}
