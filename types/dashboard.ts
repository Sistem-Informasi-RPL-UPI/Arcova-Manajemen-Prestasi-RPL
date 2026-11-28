/**
 * Kontrak respons API Dashboard (juga dipakai profil publik, tanpa login).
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
  /** Poin yang diperoleh per bulan pada tahun berjalan. */
  tren: { bulan: number; poin: number }[]; // bulan 1-12
  /** Distribusi poin per group. */
  distribusiGroup: { groupId: string; nama: string; poin: number; persen: number }[];
  /** Rekap per kategori. */
  rekap: { categoryId: string; nama: string; poin: number; kegiatan: number }[];
}
