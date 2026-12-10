import { ApiResponse } from "@/types/user";

/**
 * Global HTTP Fetcher Helper
 *
 * Fungsi ini membungkus fetch bawaan browser agar:
 * 1. Otomatis menyertakan header 'Content-Type': 'application/json'.
 * 2. Otomatis melakukan parsing JSON.
 * 3. Menangani error jaringan maupun HTTP status code non-2xx secara seragam.
 * 4. Type-safe dengan generic TypeScript <T>.
 */
export async function apiFetch<T>(
  endpoint: string,
  options?: RequestInit,
  allowRetry = true
): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(endpoint, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });

    if (res.status === 401 && allowRetry) {
      const refreshRes = await fetch("/auth/refresh", {
        method: "POST",
        credentials: "same-origin",
      });
      if (refreshRes.ok) {
        return apiFetch<T>(endpoint, options, false);
      }
    }

    const data: ApiResponse<T> = await res.json();

    if (!res.ok) {
      return {
        success: false,
        error: data.error || data.message || `Request gagal dengan status ${res.status}`,
      };
    }

    return data;
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Gagal terhubung ke server (Network error).",
    };
  }
}

/**
 * Objek helper untuk method HTTP umum: GET, POST, PUT, DELETE
 *
 * Contoh penggunaan:
 * - const res = await api.get<User[]>("/api/users");
 * - const res = await api.post<User>("/api/users", { name: "Budi", email: "budi@mail.com" });
 * - const res = await api.delete(`/api/users/${id}`);
 */
export const api = {
  get: <T>(endpoint: string, options?: RequestInit) =>
    apiFetch<T>(endpoint, { method: "GET", ...options }),

  post: <T, B = unknown>(endpoint: string, body?: B, options?: RequestInit) =>
    apiFetch<T>(endpoint, {
      method: "POST",
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...options,
    }),

  put: <T, B = unknown>(endpoint: string, body?: B, options?: RequestInit) =>
    apiFetch<T>(endpoint, {
      method: "PUT",
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...options,
    }),

  delete: <T>(endpoint: string, options?: RequestInit) =>
    apiFetch<T>(endpoint, { method: "DELETE", ...options }),
};
