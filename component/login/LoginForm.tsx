"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, GraduationCap, X } from "lucide-react";
import InputField from "./InputField";
import ButtonLogin from "./ButtonLogin";

const SSO_ERROR_MESSAGES: Record<
  string,
  { title: string; description: string }
> = {
  invalid_request: {
    title: "Permintaan SSO Tidak Sah",
    description:
      "Parameter client_id atau redirect_uri tidak sah. Hubungi administrator aplikasi.",
  },
  access_denied: {
    title: "Akses SSO Ditolak",
    description:
      "Role akun SSO Anda tidak diizinkan untuk mengakses portal ini.",
  },
  unsupported_response_type: {
    title: "Konfigurasi PKCE / Response Type Salah",
    description:
      "Parameter response_type atau PKCE tidak sesuai dengan konfigurasi server SSO.",
  },
  invalid_grant: {
    title: "Kode / PKCE SSO Tidak Valid",
    description:
      "Verifikasi PKCE atau kode otorisasi SSO gagal. Silakan coba login ulang.",
  },
  invalid_state: {
    title: "Sesi Login SSO Kedaluwarsa",
    description:
      "State atau cookie sesi SSO tidak cocok. Silakan ulangi proses login SSO.",
  },
  sso_failed: {
    title: "Login SSO Gagal",
    description:
      "Terjadi kendala saat memverifikasi akun Anda dengan server SSO.",
  },
};

interface LoginCredentials {
  nim: string;
  password: string;
}

interface FormErrors {
  nim?: string;
  password?: string;
}

interface LoginFormProps {
  onLoginSubmit?: (credentials: LoginCredentials) => Promise<void> | void;
  onSsoClick?: () => void;
  className?: string;
}

export default function LoginForm({
  onLoginSubmit,
  onSsoClick,
  className = "",
}: LoginFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<LoginCredentials>({
    nim: "",
    password: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [ssoError, setSsoError] = useState<{
    code: string;
    title: string;
    description: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSsoLoading, setIsSsoLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("sso_error") ?? params.get("error");
    if (!code) return;

    const rawDescription =
      params.get("sso_error_description") ?? params.get("error_description");
    const mapped = SSO_ERROR_MESSAGES[code];

    setSsoError({
      code,
      title: mapped?.title ?? "Login SSO Gagal",
      description:
        rawDescription?.trim() ||
        mapped?.description ||
        "Terjadi kesalahan saat melakukan autentikasi SSO.",
    });
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const field = name as keyof LoginCredentials;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (serverError) {
      setServerError(null);
    }
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.nim.trim()) {
      newErrors.nim = "NIM wajib diisi.";
    }
    if (!formData.password) {
      newErrors.password = "Kata sandi wajib diisi.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;

    setServerError(null);
    setIsLoading(true);
    try {
      if (onLoginSubmit) {
        await onLoginSubmit(formData);
        return;
      }

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nim: formData.nim.trim(),
          password: formData.password,
        }),
      });

      const data = (await res.json()) as { message?: string };
      if (!res.ok) {
        setServerError(
          data.message ?? "Login gagal. Periksa NIM dan kata sandi Anda."
        );
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setServerError("Tidak dapat terhubung ke server. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSso = () => {
    setSsoError(null);
    setIsSsoLoading(true);

    if (onSsoClick) {
      onSsoClick();
      return;
    }

    try {
      window.location.href = "/sso/login";
    } catch {
      setIsSsoLoading(false);
      setSsoError({
        code: "sso_failed",
        title: "Gagal Mengalihkan ke SSO",
        description:
          "Browser gagal mengalihkan halaman ke server SSO. Silakan coba lagi.",
      });
    }
  };

  return (
    <div
      className={`w-full max-w-[460px] bg-white rounded-2xl shadow-[0_8px_30px_rgb(15,23,42,0.04)] border border-slate-100/80 px-7 py-9 sm:px-10 sm:py-11 ${className}`}
    >
      {/* Header Kartu */}
      <div className="mb-7">
        <h1 className="text-[24px] sm:text-[26px] font-bold text-[#0F172A] tracking-tight">
          Masuk ke Akun Anda
        </h1>
        <p className="mt-2 text-[14px] text-[#64748B] leading-[1.6] text-justify">
          Portal Prestasi dan Rekognisi Mahasiswa S1 Rekayasa Perangkat Lunak UPI
          Cibiru
        </p>
      </div>

      {/* Form Input */}
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <InputField
          id="nim"
          label="Nomor Induk Mahasiswa (NIM)"
          type="text"
          value={formData.nim}
          onChange={handleChange}
          placeholder="NIM anda"
          error={errors.nim}
          required
        />

        <InputField
          id="password"
          label="Kata Sandi"
          type="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Masukan kata sandi anda"
          error={errors.password}
          required
        />

        {serverError && (
          <div
            role="alert"
            className="rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-700"
          >
            {serverError}
          </div>
        )}

        <div className="pt-1">
          <ButtonLogin type="submit" variant="primary" isLoading={isLoading}>
            Masuk
          </ButtonLogin>
        </div>
      </form>

      {/* Divider */}
      <div className="relative my-6 flex items-center justify-center">
        <div className="w-full border-t border-slate-200/80" />
        <span className="bg-white px-3.5 text-[11px] font-semibold tracking-wider text-[#64748B] uppercase whitespace-nowrap">
          ATAU LANJUTKAN DENGAN
        </span>
        <div className="w-full border-t border-slate-200/80" />
      </div>

      {/* Error SSO */}
      {ssoError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-3 rounded-[10px] border border-red-200 bg-red-50/90 p-3.5 text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[13px] font-bold text-red-900">
                {ssoError.title}
              </p>
              <span className="rounded bg-red-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-red-700">
                {ssoError.code}
              </span>
            </div>
            <p className="mt-1 text-[12.5px] leading-relaxed text-red-700">
              {ssoError.description}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSsoError(null)}
            aria-label="Tutup pesan error SSO"
            className="shrink-0 cursor-pointer rounded p-0.5 text-red-500 transition-colors hover:bg-red-100 hover:text-red-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Tombol SSO */}
      <ButtonLogin
        type="button"
        variant="sso"
        icon={GraduationCap}
        isLoading={isSsoLoading}
        onClick={handleSso}
      >
        Masuk menggunakan SSO
      </ButtonLogin>
    </div>
  );
}
