
import type { Metadata } from "next";
import "./globals.css";

import Header from "@/component/Header";
import Footer from "@/component/Footer";

export const metadata: Metadata = {
  title: "Dashboard | Rekayasa Perangkat Lunak",
  description:
    "Wadah kolaborasi akademik dan portofolio mahasiswa Rekayasa Perangkat Lunak.",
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

          {/* Header */}
          <Header />

          {/* Main Content */}
          <main className="flex-1">
            {children}
          </main>

          {/* Footer */}
          <Footer />

        </div>

      </body>
    </html>
  );
}
