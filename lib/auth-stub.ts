/**
 * SEMENTARA sampai Auth (Harmoni) jadi: NIM pengguna yang sedang login.
 * Bisa diubah lewat DEV_NIM di .env. Default = NIM mahasiswa di seeder.
 */
export function getCurrentNim(): string {
  return process.env.DEV_NIM ?? "2201010001";
}
