
import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import ManageContent from "@/component/manage/ManageContent";
import { ManageSkeleton } from "@/component/Skeletons";
import { getDashboardData } from "@/lib/services/dashboardService";
import { getCurrentSessionUser } from "@/lib/auth-session";

export const metadata: Metadata = {
  title: "Manage | Arcova",
};

async function ManagePageContent() {
  // Menunggu request agar tidak terkena prerender.
  await connection();

  const user = await getCurrentSessionUser();
  if (!user) {
    redirect("/login");
  }

  const data = await getDashboardData({
    nim: user.subtitle,
  });

  if (!data) {
    return (
      <p className="rounded-xl bg-white p-8 text-center text-slate-600 shadow-sm">
        Data portofolio belum tersedia untuk akun ini.
      </p>
    );
  }

  return (
    <div className="page-shell">
      <main className="page-container space-y-6">
        <ManageContent mahasiswa={data.mahasiswa} />
      </main>
    </div>
  );
}

export default function ManagePage() {
  return (
    <Suspense fallback={<ManageSkeleton />}>
      <ManagePageContent />
    </Suspense>
  );
}
