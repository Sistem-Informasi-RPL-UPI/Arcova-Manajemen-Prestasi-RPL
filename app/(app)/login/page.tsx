import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import LoginForm from "@/component/login/LoginForm";
import { getCurrentSessionUser } from "@/lib/auth-session";

const PESAN: Record<string, string> = {
  "bukan-admin": "Akun SSO ini tidak punya akses. Login SSO hanya untuk admin; mahasiswa masuk dengan NIM.",
  "sso-ditolak": "Login SSO dibatalkan atau ditolak.",
};

async function Isi({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  await connection();
  // Sudah login: tidak perlu melihat halaman login lagi.
  const user = await getCurrentSessionUser();
  if (user) redirect(user.dashboardHref);

  const sp = await searchParams;
  const kode = Array.isArray(sp.error) ? sp.error[0] : sp.error;
  return <LoginForm pesanAwal={kode ? (PESAN[kode] ?? null) : null} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <div className="flex w-full items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="h-96 w-full max-w-[460px] animate-pulse rounded-2xl bg-white" />}>
        <Isi searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
