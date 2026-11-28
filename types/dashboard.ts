/**
 * Kontrak respons API Dashboard (juga dipakai profil publik nantinya).
 * Semua angka dihitung dari data prestasi, bukan statis.
 */
export interface DashboardData {
  mahasiswa: {
    nama: string;
    nim: string;
    angkatan: number;
    totalPoin: number;
    targetPoin: number;
  };
  /** Tahun yang dipakai grafik tren. null jika belum ada data sama sekali. */
  tahun: number | null;
  /** Poin yang diperoleh per bulan pada `tahun`. bulan 1-12. */
  tren: { bulan: number; poin: number }[];
  /** Diagram lingkaran: ringkasan per GRUP (A-G seperti SIAK), hanya yang punya poin. persen total = 100. */
  distribusiGroup: { groupId: string; kode: string; nama: string; poin: number; persen: number }[];
  /** Tabel: per KATEGORI (PKM, P2MW, ...), semua kategori termasuk yang 0. kodeGroup menunjukkan grupnya. */
  rekap: { categoryId: string; nama: string; groupId: string; groupNama: string; kodeGroup: string; poin: number; kegiatan: number }[];
}
