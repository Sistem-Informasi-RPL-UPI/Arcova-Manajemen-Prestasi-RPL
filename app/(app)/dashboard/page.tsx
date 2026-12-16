import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import DashboardView from "@/component/dashboard/DashboardView";
import { DashboardSkeleton } from "@/component/Skeletons";
import { getDashboardData } from "@/lib/services/dashboardService";
import { getCurrentSessionUser } from "@/lib/auth-session";

export const metadata: Metadata = { title: "Dashboard | Portofolio Mahasiswa" };

async function DashboardContent() {
  await connection(); // dirender saat ada request (membaca database), bukan saat build
  const user = await getCurrentSessionUser();
  if (!user) {
    redirect("/login");
  }
  const data = await getDashboardData({ nim: user.subtitle });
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
    <div className="page-shell">
      <main className="page-container">
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardContent />
        </Suspense>
      </main>
    </div>
  );
}
