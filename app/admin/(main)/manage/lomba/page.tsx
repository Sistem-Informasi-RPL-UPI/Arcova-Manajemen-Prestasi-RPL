"use client";

import dynamic from "next/dynamic";
import { AdminTableSkeleton } from "@/component/Skeletons";

const ManageLombaContent = dynamic(
  () => import("@/component/manage-lomba/ManageLombaContent"),
  {
    ssr: false,
    loading: () => <AdminTableSkeleton />,
  }
);

export default function ManageLombaPage() {
  return <ManageLombaContent />;
}