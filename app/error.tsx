"use client";

import { useEffect } from "react";
import ErrorState from "@/component/ErrorState";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string; statusCode?: number; status?: number };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  const statusCode = error.statusCode ?? error.status ?? 500;

  return (
    <ErrorState
      statusCode={statusCode}
      title="Terjadi Kesalahan"
      description={
        error.message ||
        "Maaf, terjadi gangguan saat memproses permintaan Anda. Silakan coba beberapa saat lagi."
      }
      onRetry={reset}
    />
  );
}
