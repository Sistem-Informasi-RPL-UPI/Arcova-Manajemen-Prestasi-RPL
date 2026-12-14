import Header from "@/component/Header";
import Footer from "@/component/Footer";
import SessionKeepAlive from "@/component/SessionKeepAlive";

export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F2F7FF]">
      <SessionKeepAlive />
      <Header />
      <main className="flex-1">{children}</main>
      {/* <Footer /> */}
    </div>
  );
}
