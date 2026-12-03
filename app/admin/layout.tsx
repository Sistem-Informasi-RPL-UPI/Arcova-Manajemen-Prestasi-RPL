import { Suspense } from "react";
import { connection } from "next/server";
import Header from "@/component/Header";
import Footer from "@/component/Footer";
import SessionKeeper from "@/component/admin/SessionKeeper";
import { requireAdminPage } from "@/lib/admin-guard";

/** Semua halaman di /admin hanya untuk admin (SSO). */
async function AdminGate({ children }: { children: React.ReactNode }) {
  await connection();
  await requireAdminPage();
  return (
    <>
      {children}
      <SessionKeeper />
    </>
  );
}

export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F2F3FF]">
      <Header variant="admin"/>
      <main className="flex-1">
        <Suspense fallback={<div className="px-5 py-8 text-sm text-slate-500 sm:px-8 lg:px-12">Memuat halaman...</div>}>
          <AdminGate>{children}</AdminGate>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
