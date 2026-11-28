# Panduan merge (slicing Landing + komponen form)

## 1. Pindahkan folder rute ke grup `(app)`
Di folder `app/`, buat folder `(app)` lalu pindahkan ke dalamnya:
- `dashboard/`, `manage/`, `admin/`   (URL tidak berubah, tanda kurung tidak masuk URL)
- `form/` -> TIMPA dengan `app/(app)/form/` dari zip ini
Hapus `app/page.tsx` (isinya salinan dashboard). Halaman `/` sekarang landing dari `app/(public)/page.tsx`.

## 2. Salin file dari zip (timpa jika sudah ada)
- `app/layout.tsx`  (kini hanya html/body)
- `app/(app)/layout.tsx`  (Header + Footer untuk halaman aplikasi)
- `app/(public)/layout.tsx` dan `app/(public)/page.tsx`  (landing)
- `component/landing/*`, `component/form/*`
- `component/TopNav.tsx`  (hanya ubah href Dashboard dari "/" menjadi "/dashboard")
- `lib/data.ts`, `lib/format.ts`, `lib/mock-landing.ts`, `lib/sample-form.ts`
- `types/landing.ts`, `types/dashboard.ts`, `types/form.ts`

## 3. Jalankan
`npm run dev`, buka `/` (landing), `/dashboard`, `/form`.

## Catatan
- `/login`, `/cari`, `/mahasiswa/[nim]` belum ada. Tautannya sudah dipasang di landing.
- `TopNavAdmin.tsx` masih berisi href "/" dan "/manage" dan nama fungsi `TopNav`. Perlu diperbaiki oleh pemilik layout.
- `lib/mock-landing.ts` dan `lib/sample-form.ts` adalah data contoh, hapus saat API terhubung.
