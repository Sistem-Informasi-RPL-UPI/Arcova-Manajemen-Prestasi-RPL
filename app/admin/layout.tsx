import { Suspense } from "react";
import { redirect } from "next/navigation";
import Header from "@/component/Header";
import Footer from "@/component/Footer";
import { getCurrentSessionUser } from "@/lib/auth-session";

async function AdminAuthGuard({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "Admin") {
    redirect("/dashboard");
  }

  return <>{children}</>;
}

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F2F3FF]" />}>
      <AdminAuthGuard>
        <div className="flex min-h-screen flex-col bg-[#F2F3FF]">
          <Header variant="admin" />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </AdminAuthGuard>
    </Suspense>
  );
}
