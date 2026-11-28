
import type { Metadata } from "next";
import "./globals.css";
import ConditionalHeader from "@/component/ConditionalHeader";

export const metadata: Metadata = {
  title: "Arcova",
  description: "Manajemen Prestasi RPL",
};

// Header dan Footer dipindah ke layout per grup rute:
// app/(public)/layout.tsx (landing) dan app/(app)/layout.tsx (dashboard, manage, form, admin).
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <ConditionalHeader />
        {children}
      </body>
    </html>
  );
}
