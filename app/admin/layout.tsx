import Header from "@/component/Header";
import Footer from "@/component/Footer";

export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F2F3FF]">
      <Header variant="admin"/>
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
