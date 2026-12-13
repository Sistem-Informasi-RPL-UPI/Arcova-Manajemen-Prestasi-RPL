# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\mahasiswa-prestasi.spec.ts >> Manajemen Prestasi Mahasiswa >> M-06 - Melakukan penghapusan prestasi
- Location: tests\mahasiswa-prestasi.spec.ts:365:3

# Error details

```
Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
Call log:
  - navigating to "/login", waiting until "load"

```

# Test source

```ts
  1   | import fs from 'node:fs';
  2   | import path from 'node:path';
  3   | import dotenv from 'dotenv';
  4   | import { test, expect, type Page, type TestInfo } from '@playwright/test';
  5   | 
  6   | dotenv.config({ path: path.resolve(process.cwd(), '.env') });
  7   | dotenv.config({ path: path.resolve(process.cwd(), '.env.local'), override: true });
  8   | 
  9   | const SCREENSHOT_DIR = path.join(process.cwd(), 'test-results', 'screenshots');
  10  | 
  11  | const MAHASISWA_NIM = process.env.MAHASISWA_NIM ?? '';
  12  | const MAHASISWA_PASSWORD = process.env.MAHASISWA_PASSWORD ?? '';
  13  | 
  14  | // Judul pada SeedCategory.ts adalah "Pengalaman Belajar dan Prestasi dari Kompetisi",
  15  | // sedangkan pada manual test case tertulis "Kompetensi". Pola regex ini mengakomodasi keduanya.
  16  | const KATEGORI_KOMPETISI_REGEX = /Pengalaman Belajar dan Prestasi dari Kompet(?:isi|ensi)/i;
  17  | 
  18  | // Data dummy PDF valid (in-memory) untuk field upload wajib sesuai EKSTENSI_FILE (.pdf, maks 5MB).
  19  | const DUMMY_PDF_FILE = {
  20  |   name: 'dokumen-prestasi.pdf',
  21  |   mimeType: 'application/pdf',
  22  |   buffer: Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF'),
  23  | };
  24  | 
  25  | // NIP dosen valid dari prisma/seeders/SeedDosen.ts (18 digit).
  26  | const VALID_DOSEN_NIP = '199004222024061001';
  27  | 
  28  | /**
  29  |  * Mengambil ID Test Case (contoh: "M-04") dari judul test untuk penamaan screenshot.
  30  |  */
  31  | function extractTestCaseId(title: string): string {
  32  |   const match = title.match(/^([A-Z]+-\d+)/);
  33  |   return match ? match[1] : title.replace(/[^a-zA-Z0-9-_]/g, '_');
  34  | }
  35  | 
  36  | /**
  37  |  * Login melalui UI halaman /login sebagai Mahasiswa.
  38  |  */
  39  | async function loginAsMahasiswa(page: Page): Promise<void> {
  40  |   const nim = process.env.MAHASISWA_NIM?.trim() ?? '';
  41  |   const password = process.env.MAHASISWA_PASSWORD ?? '';
  42  | 
  43  |   if (!nim || !password) {
  44  |     throw new Error(
  45  |       'Environment variable MAHASISWA_NIM dan MAHASISWA_PASSWORD wajib diisi pada file .env sebelum menjalankan pengujian.'
  46  |     );
  47  |   }
  48  | 
> 49  |   await page.goto('/login');
      |              ^ Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
  50  |   await expect(page.getByRole('heading', { name: 'Masuk ke Akun Anda' })).toBeVisible();
  51  | 
  52  |   const nimInput = page.getByLabel('Nomor Induk Mahasiswa (NIM)');
  53  |   const passwordInput = page.getByLabel('Kata Sandi');
  54  |   const submitButton = page.getByRole('button', { name: 'Masuk', exact: true });
  55  | 
  56  |   await expect(nimInput).toBeVisible();
  57  |   await expect(passwordInput).toBeVisible();
  58  |   await expect(submitButton).toBeEnabled();
  59  | 
  60  |   await nimInput.fill(nim);
  61  |   await expect(nimInput).toHaveValue(nim);
  62  | 
  63  |   await passwordInput.fill(password);
  64  |   await expect(passwordInput).toHaveValue(password);
  65  | 
  66  |   await submitButton.click();
  67  | 
  68  |   await expect(page).toHaveURL(/\/dashboard/);
  69  |   await expect(page.getByRole('link', { name: 'Manage', exact: true })).toBeVisible();
  70  | }
  71  | /**
  72  |  * Navigasi ke halaman Manage melalui link "Manage" pada Navbar.
  73  |  */
  74  | async function navigateToManage(page: Page): Promise<void> {
  75  |   const manageLink = page.getByRole('link', { name: 'Manage', exact: true });
  76  |   await expect(manageLink).toBeVisible();
  77  |   await manageLink.click();
  78  | 
  79  |   await expect(page).toHaveURL(/\/manage/);
  80  |   await expect(
  81  |     page.getByRole('heading', { name: 'Kategori Pengalaman Belajar & Rekognisi' })
  82  |   ).toBeVisible();
  83  | }
  84  | 
  85  | /**
  86  |  * Memilih kartu kategori "Pengalaman Belajar dan Prestasi dari Kompetisi/Kompetensi"
  87  |  * dan menunggu tabel kategori selesai dimuat.
  88  |  */
  89  | async function selectKompetisiCategory(page: Page): Promise<void> {
  90  |   const categoryRegion = page.getByRole('region', { name: 'Daftar kategori' });
  91  |   await expect(categoryRegion).toBeVisible();
  92  | 
  93  |   const categoryButton = categoryRegion.getByRole('button', {
  94  |     name: KATEGORI_KOMPETISI_REGEX,
  95  |   });
  96  |   await expect(categoryButton).toBeVisible();
  97  |   await categoryButton.click();
  98  | 
  99  |   await expect(
  100 |     page.locator('section h2').filter({ hasText: KATEGORI_KOMPETISI_REGEX })
  101 |   ).toBeVisible();
  102 |   await expect(page.getByRole('button', { name: 'Tambah' })).toBeVisible();
  103 |   await expect(page.getByRole('table')).toBeVisible();
  104 | }
  105 | 
  106 | /**
  107 |  * Membaca nilai angka Total Poin pada DashboardHeader halaman Manage.
  108 |  */
  109 | async function readTotalPoin(page: Page): Promise<number> {
  110 |   const totalPoinValue = page
  111 |     .getByText('Total Poin', { exact: true })
  112 |     .locator('..')
  113 |     .locator('span')
  114 |     .first();
  115 |   await expect(totalPoinValue).toBeVisible();
  116 |   const rawText = (await totalPoinValue.textContent())?.trim() ?? '';
  117 |   const parsed = Number.parseInt(rawText.replace(/[^\d-]/g, ''), 10);
  118 |   expect(Number.isNaN(parsed)).toBe(false);
  119 |   return parsed;
  120 | }
  121 | 
  122 | /**
  123 |  * Mengisi seluruh field formulir kategori Kompetisi melalui interaksi UI.
  124 |  */
  125 | async function fillKompetisiForm(
  126 |   page: Page,
  127 |   data: {
  128 |     namaKegiatan: string;
  129 |     penyelenggara: string;
  130 |     timPemain?: 'Individual' | 'Beregu';
  131 |     dosenNip?: string;
  132 |     durasiWaktu?: '<3 Bulan' | '3-6 Bulan' | '>6 Bulan';
  133 |     levelEvent?: 'Kabupaten/Kota' | 'Provinsi' | 'Nasional' | 'ASEAN' | 'Asia' | 'Dunia';
  134 |     prestasiLuaran?: 'Lolos Babak Kualifikasi' | 'Juara IV' | 'Juara III' | 'Juara II' | 'Juara I';
  135 |     kategoriEvent?:
  136 |       | 'Multi-event umum'
  137 |       | 'Multi-event khusus'
  138 |       | 'Single-event umum'
  139 |       | 'Single-event khusus';
  140 |     relevansi?: 'Tidak Relevan' | 'Kurang Relevan' | 'Relevan' | 'Sangat Relevan';
  141 |     kontribusiIku?: 'Tidak menunjang IKU' | 'Menunjang IKU';
  142 |   }
  143 | ): Promise<void> {
  144 |   const namaKegiatanInput = page.getByLabel(/Nama Kegiatan Kompetensi/);
  145 |   await expect(namaKegiatanInput).toBeVisible();
  146 |   await namaKegiatanInput.fill(data.namaKegiatan);
  147 |   await expect(namaKegiatanInput).toHaveValue(data.namaKegiatan);
  148 | 
  149 |   const penyelenggaraInput = page.getByLabel(/Penyelenggara/);
```