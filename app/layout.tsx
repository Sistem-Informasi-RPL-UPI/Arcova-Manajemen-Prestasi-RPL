import type { Metadata } from "next";
import "./globals.css";
import ConditionalHeader from "@/component/ConditionalHeader";

export const metadata: Metadata = {
  title: "Arcova",
  description: "Manajemen Prestasi RPL",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>
        <ConditionalHeader />
        {children}
      </body>
    </html>
  );
}