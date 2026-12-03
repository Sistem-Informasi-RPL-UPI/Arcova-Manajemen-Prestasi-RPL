"use client";

import { useEffect } from "react";

const INTERVAL_MS = 10 * 60 * 1000; // sesi lokal berlaku 15 menit
const JEDA_MIN_MS = 2 * 60 * 1000;

/**
 * Menjaga sesi admin tetap hidup selama halaman admin terbuka: memperbarui sesi lewat
 * refresh token secara berkala dan saat tab kembali aktif. Kalau refresh token sudah
 * tidak berlaku, admin diarahkan ke /login.
 */
export default function SessionKeeper() {
  useEffect(() => {
    let terakhir = Date.now();
    let selesai = false;

    async function perbarui() {
      terakhir = Date.now();
      try {
        const res = await fetch("/auth/refresh", { method: "POST" });
        if (res.status === 401 && !selesai) window.location.assign("/login");
      } catch {
        // Gangguan jaringan sementara: coba lagi pada giliran berikutnya.
      }
    }

    const timer = setInterval(perbarui, INTERVAL_MS);
    function saatKembali() {
      if (document.visibilityState === "visible" && Date.now() - terakhir > JEDA_MIN_MS) void perbarui();
    }
    document.addEventListener("visibilitychange", saatKembali);

    return () => {
      selesai = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", saatKembali);
    };
  }, []);

  return null;
}
