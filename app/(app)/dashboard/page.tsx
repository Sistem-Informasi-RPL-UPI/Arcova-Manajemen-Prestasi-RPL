import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import DashboardView from "@/component/dashboard/DashboardView";
import { getDashboardData } from "@/lib/services/dashboardService";
import { getCurrentNim } from "@/lib/auth-stub";

export const metadata: Metadata = { title: "Dashboard | Portofolio Mahasiswa" };

async function DashboardContent() {
  await connection(); // dirender saat ada request (membaca database), bukan saat build
  // Dipanggil langsung di server (tanpa fetch ke /api/dashboard sendiri).
  // TODO (Integrasi Dashboard): getCurrentNim() diganti sesi login dari Auth.
  const data = await getDashboardData({ nim: getCurrentNim() });
  if (!data) {
    return (
      <p className="rounded-xl bg-white p-8 text-center text-slate-600 shadow-sm">
        Data portofolio belum tersedia untuk akun ini.
      </p>
    );
  }
  return <DashboardView data={data} />;
}
import { Suspense } from "react";
import type { Metadata } from "next";
import DashboardView from "@/component/dashboard/DashboardView";
import { getDashboardData } from "@/lib/services/dashboardService";
import { getCurrentNim } from "@/lib/auth-stub";

export const metadata: Metadata = { title: "Dashboard | Portofolio Mahasiswa" };

async function DashboardContent() {
  // Dipanggil langsung di server (tanpa fetch ke /api/dashboard sendiri).
  // TODO (Integrasi Dashboard): getCurrentNim() diganti sesi login dari Auth.
  const data = await getDashboardData({ nim: getCurrentNim() });
  if (!data) {
    return (
      <p className="rounded-xl bg-white p-8 text-center text-slate-600 shadow-sm">
        Data portofolio belum tersedia untuk akun ini.
      </p>
    );
  }
  return <DashboardView data={data} />;
}

export default function DashboardPage() {
  return (
    <div className="px-5 py-6 sm:px-8 lg:px-12">
      <main className="mx-auto max-w-[1440px]">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-white" />}>
          <DashboardContent />
        </Suspense>
      </main>
    </div>
  );
}
