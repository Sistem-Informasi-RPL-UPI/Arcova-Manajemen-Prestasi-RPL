import { redirect } from "next/navigation";
import { getCurrentSessionUser } from "@/lib/auth-session";

// Form diisi dari halaman Manage (pilih kategori lalu "Tambah"). Rute lama /form diarahkan ke sana.
export default async function FormPage() {
  const user = await getCurrentSessionUser();
  if (!user) {
    redirect("/login");
  }
  redirect("/manage");
}
