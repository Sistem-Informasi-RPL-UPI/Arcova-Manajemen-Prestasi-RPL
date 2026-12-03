
import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import ManageContent from "@/component/manage/ManageContent";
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
    <div className="min-h-screen bg-[#F2F3FF] px-5 py-6 sm:px-8 lg:px-12">
      <main className="mx-auto max-w-[1440px] space-y-6">
        <ManageContent mahasiswa={data.mahasiswa} />
      </main>
    </div>
  );
}

export default function ManagePage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          Memuat halaman Manage...
        </div>
      }
    >
      <ManagePageContent />
    </Suspense>
  );
}
