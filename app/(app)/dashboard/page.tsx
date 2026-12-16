import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

import DashboardView from "@/component/dashboard/DashboardView";
import { DashboardSkeleton } from "@/component/Skeletons";
import { getDashboardData } from "@/lib/services/dashboardService";
import { getCurrentSessionUser } from "@/lib/auth-session";

export const metadata: Metadata = {
  title: "Dashboard | Portofolio Mahasiswa",
};

async function DashboardContent() {
  // Membaca data secara dinamis saat ada request.
  await connection();

  // Mengambil informasi pengguna yang sedang login.
  const user = await getCurrentSessionUser();

  // Jika belum login, arahkan ke halaman login.
  if (!user) {
    redirect("/login");
  }

  // Dashboard ini khusus untuk akun mahasiswa.
  // Sesi SSO tidak boleh menggunakan subtitle sebagai NIM.
  if (user.source !== "mahasiswa") {
    redirect("/login");
  }

  // Mengambil data dashboard berdasarkan NIM mahasiswa.
  const data = await getDashboardData({
    nim: user.subtitle,
  });

  // Jika data mahasiswa belum tersedia.
  if (!data) {
    return (
      <p className="rounded-xl bg-white p-8 text-center text-slate-600 shadow-sm">
        Data portofolio belum tersedia untuk akun ini.
      </p>
    );
  }

  // Menampilkan dashboard mahasiswa.
  return <DashboardView data={data} currentUser={true} />;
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
