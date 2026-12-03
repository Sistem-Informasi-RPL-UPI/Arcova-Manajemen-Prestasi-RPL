import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdminPage } from "@/lib/admin-guard";
import ManagePengguna from "@/component/manage-pengguna/ManagePengguna";

async function Isi() {
  await connection();
  await requireAdminPage();
  return <ManagePengguna jenis="mahasiswa" />;
}

export default function ManageMahasiswaPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F2F5FB] px-5 py-7 sm:px-8 lg:px-12">Memuat halaman...</div>}>
      <Isi />
    </Suspense>
  );
}
