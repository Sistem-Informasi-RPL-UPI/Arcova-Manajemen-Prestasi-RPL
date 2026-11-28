"use client";

import dynamic from "next/dynamic";

const ManageLombaContent = dynamic(
  () => import("@/component/manage-lomba/ManageLombaContent"),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen bg-[#F2F5FB] px-5 py-7 sm:px-8 lg:px-12">
        Memuat halaman...
      </div>
    ),
  }
);

export default function ManageLombaPage() {
  return <ManageLombaContent />;
}