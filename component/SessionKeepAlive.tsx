"use client";

import { useEffect } from "react";

const REFRESH_INTERVAL_MS = 10 * 60 * 1000; // 10 menit

/**
 * Menjaga sesi SSO tetap aktif selama pengguna berada di halaman terproteksi
 * dengan memanggil POST /auth/refresh secara berkala di background.
 */
export default function SessionKeepAlive() {
  useEffect(() => {
    let active = true;

    const pingRefresh = async () => {
      if (!active || document.visibilityState !== "visible") return;
      try {
        await fetch("/auth/refresh", {
          method: "POST",
          credentials: "same-origin",
        });
      } catch {
        // Abaikan error jaringan sementara; proxy.ts tetap akan menangani saat navigasi.
      }
    };

    const interval = setInterval(pingRefresh, REFRESH_INTERVAL_MS);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void pingRefresh();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      active = false;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return null;
}
