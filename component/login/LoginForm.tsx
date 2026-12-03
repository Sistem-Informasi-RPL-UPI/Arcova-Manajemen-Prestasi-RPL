"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap } from "lucide-react";
import InputField from "./InputField";
import ButtonLogin from "./ButtonLogin";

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
  /** Pesan galat dari server (mis. hasil redirect SSO ditolak). */
  pesanAwal?: string | null;
}

export default function LoginForm({
  onLoginSubmit,
  onSsoClick,
  className = "",
  pesanAwal = null,
}: LoginFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<LoginCredentials>({
    nim: "",
    password: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<string | null>(pesanAwal);
  const [isLoading, setIsLoading] = useState(false);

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
    if (onSsoClick) {
      onSsoClick();
      return;
    }
    window.location.href = "/sso/login";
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
          KHUSUS ADMIN
        </span>
        <div className="w-full border-t border-slate-200/80" />
      </div>

      {/* Tombol SSO */}
      <ButtonLogin
        type="button"
        variant="sso"
        icon={GraduationCap}
        onClick={handleSso}
      >
        Masuk sebagai Admin (SSO)
      </ButtonLogin>
    </div>
  );
}
