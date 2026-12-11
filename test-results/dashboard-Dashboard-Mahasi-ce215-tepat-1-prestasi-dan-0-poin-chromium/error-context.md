# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: dashboard.spec.ts >> Dashboard Mahasiswa - otomatis >> TC-DSH-003-A | dashboard dengan tepat 1 prestasi dan 0 poin
- Location: tests\dashboard.spec.ts:42:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: /^Halo,/ })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('heading', { name: /^Halo,/ }) with timeout 5000ms
  - waiting for getByRole('heading', { name: /^Halo,/ })

```

```yaml
- banner:
  - link "Logo RPL UPI Rekayasa Perangkat Lunak":
    - /url: /
    - img "Logo RPL UPI"
    - text: Rekayasa Perangkat Lunak
- main:
  - heading "Masuk ke Akun Anda" [level=1]
  - paragraph: Portal Prestasi dan Rekognisi Mahasiswa S1 Rekayasa Perangkat Lunak UPI Cibiru
  - text: Nomor Induk Mahasiswa (NIM)
  - textbox "Nomor Induk Mahasiswa (NIM)" [required]:
    - /placeholder: NIM anda
  - text: Kata Sandi
  - textbox "Kata Sandi" [required]:
    - /placeholder: Masukan kata sandi anda
  - button "Lihat kata sandi"
  - button "Masuk"
  - text: ATAU LANJUTKAN DENGAN
  - button "Masuk menggunakan SSO"
- alert
```

# Test source

```ts
  1  | import { test, expect } from "@playwright/test";
  2  | 
  3  | test.describe("Dashboard Mahasiswa - otomatis", () => {
  4  |   test("TC-DSH-001-A | ringkasan dashboard sesuai data API", async ({ page }) => {
  5  |     await page.goto("/dashboard");
  6  |     await expect(page.getByRole("heading", { name: /^Halo,/ })).toBeVisible();
  7  | 
  8  |     const response = await page.request.get("/api/dashboard");
  9  |     expect(response.status()).toBe(200);
  10 |     const json = await response.json();
  11 |     expect(json.success).toBe(true);
  12 | 
  13 |     const data = json.data;
  14 |     const totalPoin = Number(data.mahasiswa.totalPoin);
  15 |     await expect(page.getByText(String(totalPoin), { exact: true }).first()).toBeVisible();
  16 | 
  17 |     const totalKegiatan = (data.rekap ?? []).reduce(
  18 |       (sum: number, item: { kegiatan?: number }) => sum + Number(item.kegiatan ?? 0),
  19 |       0,
  20 |     );
  21 |     // Jumlah kegiatan dihitung dari rekap API; header dashboard tidak menampilkan total prestasi sebagai angka terpisah.
  22 |     expect(totalKegiatan).toBeGreaterThanOrEqual(0);
  23 |   });
  24 | 
  25 |   test("TC-DSH-002-A | dashboard mahasiswa dengan 0 prestasi", async ({ page }) => {
  26 |     await page.goto("/dashboard");
  27 |     await expect(page.getByRole("heading", { name: /^Halo,/ })).toBeVisible();
  28 | 
  29 |     const response = await page.request.get("/api/dashboard");
  30 |     expect(response.status()).toBe(200);
  31 |     const { data } = await response.json();
  32 | 
  33 |     const jumlahKegiatan = (data.rekap ?? []).reduce(
  34 |       (sum: number, item: { kegiatan?: number }) => sum + Number(item.kegiatan ?? 0),
  35 |       0,
  36 |     );
  37 |     expect(jumlahKegiatan).toBe(0);
  38 |     expect(Number(data.mahasiswa.totalPoin)).toBe(0);
  39 |     await expect(page.getByText(/Belum ada portofolio yang tercatat/i)).toBeVisible();
  40 |   });
  41 | 
  42 |   test("TC-DSH-003-A | dashboard dengan tepat 1 prestasi dan 0 poin", async ({ page }) => {
  43 |     await page.goto("/dashboard");
> 44 |     await expect(page.getByRole("heading", { name: /^Halo,/ })).toBeVisible();
     |                                                                 ^ Error: expect(locator).toBeVisible() failed
  45 | 
  46 |     const response = await page.request.get("/api/dashboard");
  47 |     expect(response.status()).toBe(200);
  48 |     const { data } = await response.json();
  49 | 
  50 |     const jumlahKegiatan = (data.rekap ?? []).reduce(
  51 |       (sum: number, item: { kegiatan?: number }) => sum + Number(item.kegiatan ?? 0),
  52 |       0,
  53 |     );
  54 |     expect(jumlahKegiatan).toBe(1);
  55 |     expect(Number(data.mahasiswa.totalPoin)).toBe(0);
  56 |   });
  57 | });
  58 | 
```