import { redirect } from "next/navigation";

// Form diisi dari halaman Manage (pilih kategori lalu "Tambah"). Rute lama /form diarahkan ke sana.
export default function FormPage() {
  redirect("/manage");
}
