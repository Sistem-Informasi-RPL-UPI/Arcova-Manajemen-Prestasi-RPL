"use client";

import { useEffect, useState } from "react";

/**
 * Mencari nama dosen dari NIP yang sudah lengkap (18 digit).
 * Hasil: { [nip]: nama } bila ada di data dosen, { [nip]: null } bila tidak ada,
 * dan belum ada kuncinya selama masih dicari.
 */
export function useCekDosen(nips: string[]): Record<string, string | null> {
  const [hasil, setHasil] = useState<Record<string, string | null>>({});
  const kunci = [...new Set(nips.filter((n) => /^\d{18}$/.test(n)))].sort().join(",");

  useEffect(() => {
    const baru = kunci ? kunci.split(",").filter((n) => !(n in hasil)) : [];
    if (baru.length === 0) return;

    const c = new AbortController();
    fetch(`/api/dosen/cek?nip=${baru.join(",")}`, { signal: c.signal })
      .then((r) => r.json())
      .then((j: { success?: boolean; data?: { dosen: { nip: string; nama: string }[] } }) => {
        if (!j.success || !j.data) return;
        const peta = new Map(j.data.dosen.map((d) => [d.nip, d.nama]));
        setHasil((h) => ({ ...h, ...Object.fromEntries(baru.map((n) => [n, peta.get(n) ?? null])) }));
      })
      .catch(() => undefined);
    return () => c.abort();
  }, [kunci, hasil]);

  return hasil;
}
