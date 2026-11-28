import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rekayasa Perangkat Lunak",
  description:
    "Wadah kolaborasi akademik dan portofolio mahasiswa Rekayasa Perangkat Lunak.",
};

// Header dan Footer dipindah ke layout per grup rute:
// app/(public)/layout.tsx (landing) dan app/(app)/layout.tsx (dashboard, manage, form, admin).
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
