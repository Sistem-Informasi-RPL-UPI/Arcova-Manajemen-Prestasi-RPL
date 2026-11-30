"use client";

import { usePathname } from "next/navigation";
import Header from "./Header";

export default function ConditionalHeader() {
  const pathname = usePathname().toLowerCase();

  const isAdmin = pathname.startsWith("/admin");

  return <Header variant={isAdmin ? "admin" : "user"} />;
}