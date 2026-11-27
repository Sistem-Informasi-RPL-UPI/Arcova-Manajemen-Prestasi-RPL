
import type { Metadata } from "next";
import "./globals.css";

import Header from "@/component/Header";
import Footer from "@/component/Footer";

export const metadata: Metadata = {
  title: "Rekayasa Perangkat Lunak | UPI Cibiru",
  description:
    "Wadah kolaborasi akademik, repositori proyek rekayasa perangkat lunak terintegrasi, dan direktori portofolio mahasiswa Rekayasa Perangkat Lunak.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#F2F3FF] antialiased">
        <div className="flex min-h-screen flex-col">

          {/* Header: TopNav + Profile Mahasiswa */}
          <Header />

          {/* Content setiap halaman */}
          <main className="w-full flex-1">
            {children}
          </main>

          {/* Footer */}
          <Footer />

        </div>
      </body>
    </html>
  );
}
