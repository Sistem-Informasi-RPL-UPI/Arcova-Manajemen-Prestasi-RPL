export interface DashboardData {
  mahasiswa: {
    nama: string;
    nim: string;
    angkatan: number;
    totalPoin: number;
    targetPoin: number;
    email?: string | null;
    foto?: string | null;
  };

  tahun: number | null;

  tren: {
    bulan: number;
    poin: number;
  }[];

  distribusiGroup: {
    groupId: string;
    kode: string;
    nama: string;
    poin: number;
    persen: number;
  }[];

  rekap: {
    categoryId: string;
    nama: string;
    groupId: string;
    groupNama: string;
    kodeGroup: string;
    poin: number;
    kegiatan: number;
  }[];
}
