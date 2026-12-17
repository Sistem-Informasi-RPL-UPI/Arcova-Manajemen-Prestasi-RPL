import type { DashboardData } from "@/types/dashboard";
import DashboardHeader from "./DashboardHeader";
import TrenBulanan from "./TrenBulanan";
import DistribusiGroup from "./DistribusiGroup";
import RekapKategori from "./RekapKategori";

export default function DashboardView({
  data,
  currentUser = true,
}: {
  data: DashboardData;
  currentUser?: boolean;
}) {
  return (
    <div className="space-y-6">
      <DashboardHeader
        data={data.mahasiswa}
        currentUser={currentUser}
      />

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <TrenBulanan tren={data.tren} tahun={data.tahun} />
        <DistribusiGroup data={data.distribusiGroup} />
      </section>

      <RekapKategori
        rekap={data.rekap}
        totalPoin={data.mahasiswa.totalPoin}
      />
    </div>
  );
}
