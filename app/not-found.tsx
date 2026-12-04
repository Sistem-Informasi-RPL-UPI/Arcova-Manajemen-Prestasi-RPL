import ErrorState from "@/component/ErrorState";

export default function NotFound() {
  return (
    <ErrorState
      statusCode={404}
      title="Halaman Tidak Ditemukan"
      description="Maaf, halaman yang Anda cari tidak tersedia, telah dipindahkan, atau alamat URL tidak valid."
    />
  );
}
