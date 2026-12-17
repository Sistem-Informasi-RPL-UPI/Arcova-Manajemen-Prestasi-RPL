/**
 * Kontrak data halaman Landing.
 * Dipakai komponen landing sekarang (data contoh) dan nantinya menjadi
 * bentuk respons API Landing: { top10: TopStudent[], lomba: Lomba[] }.
 */
export interface TopStudent {
  rank: number;
  /** ID profil publik (UUID) untuk URL /mahasiswa/[id]. */
  profileId: string;
  nim: string;
  name: string;
  email?: string | null;
  angkatan: number;
  totalPoin: number;
  jumlahPortofolio: number;
  /** URL foto profil mahasiswa. */
  photoUrl?: string | null;
}

export interface Berita {
  id: string;
  title: string;
  excerpt: string;
  /** Opsional. Jika kosong, kartu memakai gambar pengganti. */
  image?: string;
  /** Tautan ke sumber berita. */
  url: string;
}

export interface Lomba {
  id: string;
  title: string;
  /** Tanggal ISO, contoh "2026-11-15". */
  tanggal: string;
  /** Opsional. Jika kosong, kartu memakai gambar pengganti. */
  posterUrl?: string;
  /** Tautan ke situs resmi penyelenggara. */
  link: string;
}

/** Bentuk respons API Landing. */
export interface LandingData {
  top10: TopStudent[];
  berita: Berita[];
  lomba: Lomba[];
}
