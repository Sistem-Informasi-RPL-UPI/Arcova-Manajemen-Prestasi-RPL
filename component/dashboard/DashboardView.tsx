import type { DashboardData } from "@/types/dashboard";
import DashboardHeader from "./DashboardHeader";
import TrenBulanan from "./TrenBulanan";
import DistribusiGroup from "./DistribusiGroup";
import RekapKategori from "./RekapKategori";

/**
 * Tampilan dashboard murni dari props. Dipakai oleh /dashboard dan nanti
 * oleh profil publik /mahasiswa/[nim] (tampilan dan isinya sama).
 */
export default function DashboardView({ data }: { data: DashboardData }) {
  return (
    <div className="space-y-6">
      <DashboardHeader data={data.mahasiswa} />
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <TrenBulanan tren={data.tren} tahun={data.tahun} />
        <DistribusiGroup data={data.distribusiGroup} />
      </section>
      <RekapKategori rekap={data.rekap} totalPoin={data.mahasiswa.totalPoin} />
    </div>
  );
}
