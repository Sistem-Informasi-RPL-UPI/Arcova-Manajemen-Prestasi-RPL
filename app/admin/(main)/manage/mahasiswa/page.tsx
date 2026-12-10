import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdminPage } from "@/lib/admin-guard";
import ManagePengguna from "@/component/manage-pengguna/ManagePengguna";
import { AdminTableSkeleton } from "@/component/Skeletons";

async function Isi() {
  await connection();
  await requireAdminPage();
  return <ManagePengguna jenis="mahasiswa" />;
}

export default function ManageMahasiswaPage() {
  return (
    <Suspense fallback={<AdminTableSkeleton />}>
      <Isi />
    </Suspense>
  );
}