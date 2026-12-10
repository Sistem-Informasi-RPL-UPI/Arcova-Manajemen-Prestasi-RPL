import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import DashboardView from "@/component/dashboard/DashboardView";
import { DashboardSkeleton } from "@/component/Skeletons";
import { getDashboardData } from "@/lib/services/dashboardService";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function Profil({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const data = await getDashboardData({ profileId: id });
  if (!data) notFound();
  // Tampilan dan isi sama dengan dashboard mahasiswa.
  return <DashboardView data={data} currentUser={false} />;
}

export default function ProfilPublikPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="page-shell">
      <main className="page-container">
        <Suspense fallback={<DashboardSkeleton />}>
          <Profil params={params} />
        </Suspense>
      </main>
    </div>
  );
}
