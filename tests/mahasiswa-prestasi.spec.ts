import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { test, expect, type Page, type TestInfo } from '@playwright/test';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env.local'), override: true });

const SCREENSHOT_DIR = path.join(process.cwd(), 'test-results', 'screenshots');

const MAHASISWA_NIM = process.env.MAHASISWA_NIM ?? '';
const MAHASISWA_PASSWORD = process.env.MAHASISWA_PASSWORD ?? '';

// Judul pada SeedCategory.ts adalah "Pengalaman Belajar dan Prestasi dari Kompetisi",
// sedangkan pada manual test case tertulis "Kompetensi". Pola regex ini mengakomodasi keduanya.
const KATEGORI_KOMPETISI_REGEX = /Pengalaman Belajar dan Prestasi dari Kompet(?:isi|ensi)/i;

// Data dummy PDF valid (in-memory) untuk field upload wajib sesuai EKSTENSI_FILE (.pdf, maks 5MB).
const DUMMY_PDF_FILE = {
  name: 'dokumen-prestasi.pdf',
  mimeType: 'application/pdf',
  buffer: Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF'),
};

// NIP dosen valid dari prisma/seeders/SeedDosen.ts (18 digit).
const VALID_DOSEN_NIP = '199004222024061001';

/**
 * Mengambil ID Test Case (contoh: "M-04") dari judul test untuk penamaan screenshot.
 */
function extractTestCaseId(title: string): string {
  const match = title.match(/^([A-Z]+-\d+)/);
  return match ? match[1] : title.replace(/[^a-zA-Z0-9-_]/g, '_');
}

/**
 * Login melalui UI halaman /login sebagai Mahasiswa.
 */
async function loginAsMahasiswa(page: Page): Promise<void> {
  const nim = process.env.MAHASISWA_NIM?.trim() ?? '';
  const password = process.env.MAHASISWA_PASSWORD ?? '';

  if (!nim || !password) {
    throw new Error(
      'Environment variable MAHASISWA_NIM dan MAHASISWA_PASSWORD wajib diisi pada file .env sebelum menjalankan pengujian.'
    );
  }

  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Masuk ke Akun Anda' })).toBeVisible();

  const nimInput = page.getByRole('textbox', { name: 'Nomor Induk Mahasiswa (NIM)' });
  const passwordInput = page.getByRole('textbox', { name: 'Kata Sandi' });
  const submitButton = page.getByRole('button', { name: 'Masuk', exact: true });

  await expect(nimInput).toBeVisible();
  await expect(passwordInput).toBeVisible();
  await expect(submitButton).toBeEnabled();

  await nimInput.fill(nim);
  await expect(nimInput).toHaveValue(nim);

  await passwordInput.fill(password);
  await expect(passwordInput).toHaveValue(password);

  await submitButton.click();

  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByRole('link', { name: 'Manage', exact: true })).toBeVisible();
}
/**
 * Navigasi ke halaman Manage melalui link "Manage" pada Navbar.
 */
async function navigateToManage(page: Page): Promise<void> {
  const manageLink = page.getByRole('link', { name: 'Manage', exact: true });
  await expect(manageLink).toBeVisible();
  await manageLink.click();

  await expect(page).toHaveURL(/\/manage/);
  await expect(
    page.getByRole('heading', { name: 'Kategori Pengalaman Belajar & Rekognisi' })
  ).toBeVisible();
}

/**
 * Memilih kartu kategori "Pengalaman Belajar dan Prestasi dari Kompetisi/Kompetensi"
 * dan menunggu tabel kategori selesai dimuat.
 */
async function selectKompetisiCategory(page: Page): Promise<void> {
  const categoryRegion = page.getByRole('region', { name: 'Daftar kategori' });
  await expect(categoryRegion).toBeVisible();

  const categoryButton = categoryRegion.getByRole('button', {
    name: KATEGORI_KOMPETISI_REGEX,
  });
  await expect(categoryButton).toBeVisible();
  await categoryButton.click();

  await expect(
    page.locator('section h2').filter({ hasText: KATEGORI_KOMPETISI_REGEX })
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Tambah' })).toBeVisible();
  await expect(page.getByRole('table')).toBeVisible();
}

/**
 * Membaca nilai angka Total Poin pada DashboardHeader halaman Manage.
 */
async function readTotalPoin(page: Page): Promise<number> {
  const totalPoinValue = page
    .getByText('Total Poin', { exact: true })
    .locator('..')
    .locator('span')
    .first();
  await expect(totalPoinValue).toBeVisible();
  const rawText = (await totalPoinValue.textContent())?.trim() ?? '';
  const parsed = Number.parseInt(rawText.replace(/[^\d-]/g, ''), 10);
  expect(Number.isNaN(parsed)).toBe(false);
  return parsed;
}

/**
 * Mengisi seluruh field formulir kategori Kompetisi melalui interaksi UI.
 */
async function fillKompetisiForm(
  page: Page,
  data: {
    namaKegiatan: string;
    penyelenggara: string;
    timPemain?: 'Individual' | 'Beregu';
    dosenNip?: string;
    durasiWaktu?: '<3 Bulan' | '3-6 Bulan' | '>6 Bulan';
    levelEvent?: 'Kabupaten/Kota' | 'Provinsi' | 'Nasional' | 'ASEAN' | 'Asia' | 'Dunia';
    prestasiLuaran?: 'Lolos Babak Kualifikasi' | 'Juara IV' | 'Juara III' | 'Juara II' | 'Juara I';
    kategoriEvent?:
      | 'Multi-event umum'
      | 'Multi-event khusus'
      | 'Single-event umum'
      | 'Single-event khusus';
    relevansi?: 'Tidak Relevan' | 'Kurang Relevan' | 'Relevan' | 'Sangat Relevan';
    kontribusiIku?: 'Tidak menunjang IKU' | 'Menunjang IKU';
  }
): Promise<void> {
  const namaKegiatanInput = page.getByLabel(/Nama Kegiatan Kompetensi/);
  await expect(namaKegiatanInput).toBeVisible();
  await namaKegiatanInput.fill(data.namaKegiatan);
  await expect(namaKegiatanInput).toHaveValue(data.namaKegiatan);

  const penyelenggaraInput = page.getByLabel(/Penyelenggara/);
  await expect(penyelenggaraInput).toBeVisible();
  await penyelenggaraInput.fill(data.penyelenggara);
  await expect(penyelenggaraInput).toHaveValue(data.penyelenggara);

  const timPemainSelect = page.getByLabel(/Tim Pemain/);
  const timPemain = data.timPemain ?? 'Individual';
  await timPemainSelect.selectOption(timPemain);
  await expect(timPemainSelect).toHaveValue(timPemain);

  const durasiSelect = page.getByLabel(/Durasi Waktu/);
  const durasiWaktu = data.durasiWaktu ?? '3-6 Bulan';
  await durasiSelect.selectOption(durasiWaktu);
  await expect(durasiSelect).toHaveValue(durasiWaktu);

  const levelSelect = page.getByLabel(/Level Event/);
  const levelEvent = data.levelEvent ?? 'Provinsi';
  await levelSelect.selectOption(levelEvent);
  await expect(levelSelect).toHaveValue(levelEvent);

  const prestasiSelect = page.getByLabel(/Prestasi\/Luaran/);
  const prestasiLuaran = data.prestasiLuaran ?? 'Juara II';
  await prestasiSelect.selectOption(prestasiLuaran);
  await expect(prestasiSelect).toHaveValue(prestasiLuaran);

  const kategoriEventSelect = page.getByLabel(/Kategori Event/);
  const kategoriEvent = data.kategoriEvent ?? 'Single-event umum';
  await kategoriEventSelect.selectOption(kategoriEvent);
  await expect(kategoriEventSelect).toHaveValue(kategoriEvent);

  const relevansiSelect = page.getByLabel(/Relevansi Bidang Ilmu/);
  const relevansi = data.relevansi ?? 'Sangat Relevan';
  await relevansiSelect.selectOption(relevansi);
  await expect(relevansiSelect).toHaveValue(relevansi);

  const ikuSelect = page.getByLabel(/Kontribusi IKU/);
  const kontribusiIku = data.kontribusiIku ?? 'Menunjang IKU';
  await ikuSelect.selectOption(kontribusiIku);
  await expect(ikuSelect).toHaveValue(kontribusiIku);

  // Isi tabel Dosen Pembimbing (wajib pada kategori Kompetisi).
  const nipInput = page.getByPlaceholder('Masukkan NIP').first();
  await expect(nipInput).toBeVisible();
  const nip = data.dosenNip ?? VALID_DOSEN_NIP;
  await nipInput.fill(nip);
  await expect(nipInput).toHaveValue(nip);

  // Unggah keempat dokumen wajib pada kategori Kompetisi.
  const uploadIds = [
    'f-Bukti Perolehan Juara',
    'f-Dokumentasi Keikutsertaan',
    'f-Bukti Pengumuman',
    'f-Surat Tugas',
  ];

  for (const id of uploadIds) {
    const fileInput = page.locator(`input[id="${id}"]`);
    await fileInput.setInputFiles(DUMMY_PDF_FILE);
  }
}

/**
 * Memastikan prasyarat data prestasi dengan Penyelenggara tertentu tersedia di tabel
 * melalui interaksi UI (menjaga isolasi antar-test tanpa manipulasi DB).
 */
async function ensureAchievementRowExists(
  page: Page,
  penyelenggara: string,
  namaKegiatanAwal: string
): Promise<void> {
  const existingRow = page.locator('tbody tr').filter({ hasText: penyelenggara }).first();
  if ((await existingRow.count()) > 0) {
    return;
  }

  await page.getByRole('button', { name: 'Tambah' }).click();
  await expect(page.getByText('Formulir Tambah Data')).toBeVisible();

  await fillKompetisiForm(page, {
    namaKegiatan: namaKegiatanAwal,
    penyelenggara,
  });

  await page.getByRole('button', { name: 'Periksa & Simpan' }).click();
  const modal = page.getByRole('dialog');
  await expect(modal).toBeVisible();
  await modal.getByRole('button', { name: 'Ya, Simpan' }).click();

  await expect(page.getByRole('heading', { name: /Prestasi tersimpan/i })).toBeVisible();
  await page.getByRole('button', { name: 'Kembali ke Daftar' }).click();
  await expect(page.locator('tbody tr').filter({ hasText: penyelenggara }).first()).toBeVisible();
}

test.describe('Manajemen Prestasi Mahasiswa', () => {
  test.afterEach(async ({ page }, testInfo: TestInfo) => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    const testCaseId = extractTestCaseId(testInfo.title);
    const statusSuffix = testInfo.status === 'passed' ? 'success' : 'failure';
    const screenshotPath = path.join(SCREENSHOT_DIR, `${testCaseId}-${statusSuffix}.png`);

    await page.screenshot({ path: screenshotPath, fullPage: true });
    await testInfo.attach(`${testCaseId}-${statusSuffix}`, {
      path: screenshotPath,
      contentType: 'image/png',
    });
  });

  test('M-04 - Melihat daftar prestasi', async ({ page }) => {
    // 1. Login sebagai Mahasiswa
    await loginAsMahasiswa(page);

    // 2. Tekan tombol "Manage" pada Navbar
    await navigateToManage(page);

    // Expected Result: Seluruh data Kategori dan Prestasi tampil
    const categoryRegion = page.getByRole('region', { name: 'Daftar kategori' });
    await expect(categoryRegion).toBeVisible();

    const categoryCards = categoryRegion.getByRole('button');
    const categoryCount = await categoryCards.count();
    expect(categoryCount).toBeGreaterThan(0);
    await expect(categoryCards.first()).toBeVisible();

    const achievementTable = page.getByRole('table');
    await expect(achievementTable).toBeVisible();
    await expect(achievementTable.getByRole('columnheader', { name: 'No' })).toBeVisible();
    await expect(
      achievementTable.getByRole('columnheader', { name: 'Kalkulasi Poin' })
    ).toBeVisible();
    await expect(achievementTable.getByRole('columnheader', { name: 'Aksi' })).toBeVisible();

    const tableRows = achievementTable.locator('tbody tr');
    await expect(tableRows.first()).toBeVisible();
    await expect(page.getByText('Belum ada data pada kategori ini.')).toBeHidden();
  });

  test('M-05 - Melakukan edit prestasi', async ({ page }) => {
    const targetPenyelenggara = 'Dinas Pendidikan Provinsi Jawa Barat';
    const updatedNamaKegiatan = 'Kompetisi Web Design Jawa Barat II';

    // 1. Login sebagai Mahasiswa
    await loginAsMahasiswa(page);

    // 2. Tekan tombol "Manage" pada Navbar
    await navigateToManage(page);

    // 3. Memilih Kategori "Pengalaman Belajar dan Prestasi dari Kompetensi"
    await selectKompetisiCategory(page);

    // Pastikan prasyarat data tersedia agar test independen
    await ensureAchievementRowExists(
      page,
      targetPenyelenggara,
      'Kompetisi Web Design Jawa Barat I'
    );

    const totalPoinSebelum = await readTotalPoin(page);

    // 4. Fokus pada Prestasi dengan Penyelenggara "Dinas Pendidikan Provinsi Jawa Barat"
    const targetRow = page.locator('tbody tr').filter({ hasText: targetPenyelenggara }).first();
    await expect(targetRow).toBeVisible();

    // 5. Tekan tombol Edit
    const editButton = targetRow.getByRole('button', { name: 'Edit' });
    await expect(editButton).toBeVisible();
    await editButton.click();

    await expect(page.getByText('Formulir Edit Data')).toBeVisible();

    // 6. Fokus pada "Nama Kegiatan Kompetensi"
    const namaKegiatanInput = page.getByLabel(/Nama Kegiatan Kompetensi/);
    await expect(namaKegiatanInput).toBeVisible();
    await namaKegiatanInput.focus();

    // 7. Ganti value menjadi "Kompetisi Web Design Jawa Barat II"
    await namaKegiatanInput.fill(updatedNamaKegiatan);
    await expect(namaKegiatanInput).toHaveValue(updatedNamaKegiatan);

    // 8. Tekan "Periksa & Simpan"
    const periksaSimpanButton = page.getByRole('button', { name: 'Periksa & Simpan' });
    await expect(periksaSimpanButton).toBeEnabled();
    await periksaSimpanButton.click();

    const confirmDialog = page.getByRole('dialog');
    await expect(confirmDialog).toBeVisible();
    await expect(
      confirmDialog.getByRole('heading', { name: 'Periksa Kembali Data Anda' })
    ).toBeVisible();
    await expect(confirmDialog).toContainText(updatedNamaKegiatan);

    // 9. Tekan "Ya, Simpan"
    const yaSimpanButton = confirmDialog.getByRole('button', { name: 'Ya, Simpan' });
    await expect(yaSimpanButton).toBeEnabled();
    await yaSimpanButton.click();

    // Expected Result 1: Perubahan berhasil disimpan
    await expect(page.getByRole('heading', { name: /Perubahan tersimpan/i })).toBeVisible();

    // Expected Result 2: Perubahan tampil pada Halaman "Manage"
    await page.getByRole('button', { name: 'Kembali ke Daftar' }).click();
    await expect(
      page.getByRole('heading', { name: 'Kategori Pengalaman Belajar & Rekognisi' })
    ).toBeVisible();

    const updatedRow = page
      .locator('tbody tr')
      .filter({ hasText: targetPenyelenggara })
      .filter({ hasText: updatedNamaKegiatan })
      .first();
    await expect(updatedRow).toBeVisible();

    // Expected Result 3: Poin berhasil ditambah / terbarui pada Total Poin
    const totalPoinSesudah = await readTotalPoin(page);
    expect(totalPoinSesudah).toBeGreaterThanOrEqual(totalPoinSebelum);
  });

  test('M-06 - Melakukan penghapusan prestasi', async ({ page }) => {
    const targetPenyelenggara = 'Kemendikbudristek';

    // 1. Login sebagai Mahasiswa
    await loginAsMahasiswa(page);

    // 2. Tekan tombol "Manage" pada Navbar
    await navigateToManage(page);

    // 3. Memilih Kategori "Pengalaman Belajar dan Prestasi dari Kompetensi"
    await selectKompetisiCategory(page);

    // Pastikan prasyarat data tersedia agar test independen
    await ensureAchievementRowExists(
      page,
      targetPenyelenggara,
      'Lomba Inovasi Teknologi Nasional'
    );

    const totalPoinSebelum = await readTotalPoin(page);

    // 4. Fokus pada Prestasi dengan Penyelenggara "Kemendikbudristek"
    const matchingRows = page.locator('tbody tr').filter({ hasText: targetPenyelenggara });
    const countBefore = await matchingRows.count();
    expect(countBefore).toBeGreaterThan(0);

    const targetRow = matchingRows.first();
    await expect(targetRow).toBeVisible();

    const poinCellText = (await targetRow.getByText(/\d+\s*Poin/).textContent())?.trim() ?? '';
    const poinItemDihapus = Number.parseInt(poinCellText.replace(/[^\d]/g, ''), 10);
    expect(Number.isNaN(poinItemDihapus)).toBe(false);

    // 5. Tekan tombol Hapus
    const deleteButton = targetRow.getByRole('button', { name: 'Hapus' });
    await expect(deleteButton).toBeVisible();
    await deleteButton.click();

    await expect(page.getByRole('heading', { name: 'Hapus Data?' })).toBeVisible();

    // 6. Tekan tombol "Ya, Hapus"
    const confirmDeleteButton = page.getByRole('button', { name: 'Ya, Hapus' });
    await expect(confirmDeleteButton).toBeEnabled();
    await confirmDeleteButton.click();

    // Expected Result 1: Penghapusan prestasi berhasil
    await expect(page.getByRole('heading', { name: 'Hapus Data?' })).toBeHidden();

    // Expected Result 2: Perubahan tampil pada Halaman "Manage"
    await expect(matchingRows).toHaveCount(countBefore - 1);

    // Expected Result 3: Poin berubah menyesuaikan dengan pengurangan dari prestasi
    const totalPoinSesudah = await readTotalPoin(page);
    expect(totalPoinSesudah).toBe(totalPoinSebelum - poinItemDihapus);
  });

  test('M-07 - Melakukan tambah prestasi', async ({ page }) => {
    const namaKegiatanBaru = `Kompetisi Rekayasa Perangkat Lunak ${Date.now()}`;
    const penyelenggaraBaru = 'Universitas Pendidikan Indonesia';

    // 1. Login sebagai Mahasiswa
    await loginAsMahasiswa(page);

    // 2. Tekan tombol "Manage" pada Navbar
    await navigateToManage(page);

    // 3. Memilih Kategori "Pengalaman Belajar dan Prestasi dari Kompetensi"
    await selectKompetisiCategory(page);

    const totalPoinSebelum = await readTotalPoin(page);

    // 4. Tekan tombol Tambah
    const tambahButton = page.getByRole('button', { name: 'Tambah' });
    await expect(tambahButton).toBeVisible();
    await tambahButton.click();

    await expect(page.getByText('Formulir Tambah Data')).toBeVisible();

    // 5. Isi seluruh data yang diperlukan
    await fillKompetisiForm(page, {
      namaKegiatan: namaKegiatanBaru,
      penyelenggara: penyelenggaraBaru,
      timPemain: 'Individual',
      dosenNip: VALID_DOSEN_NIP,
      durasiWaktu: '3-6 Bulan',
      levelEvent: 'Nasional',
      prestasiLuaran: 'Juara I',
      kategoriEvent: 'Multi-event umum',
      relevansi: 'Sangat Relevan',
      kontribusiIku: 'Menunjang IKU',
    });

    // 6. Tekan tombol "Periksa & Simpan"
    const periksaSimpanButton = page.getByRole('button', { name: 'Periksa & Simpan' });
    await expect(periksaSimpanButton).toBeEnabled();
    await periksaSimpanButton.click();

    const confirmDialog = page.getByRole('dialog');
    await expect(confirmDialog).toBeVisible();
    await expect(
      confirmDialog.getByRole('heading', { name: 'Periksa Kembali Data Anda' })
    ).toBeVisible();

    // Baca estimasi poin yang ditampilkan pada modal konfirmasi
    const estimasiPoinText =
      (await confirmDialog.getByText(/\d+\s*Poin/).textContent())?.trim() ?? '';
    const poinDitambahkan = Number.parseInt(estimasiPoinText.replace(/[^\d]/g, ''), 10);
    expect(Number.isNaN(poinDitambahkan)).toBe(false);

    // 7. Tekan tombol "Ya, Simpan"
    const yaSimpanButton = confirmDialog.getByRole('button', { name: 'Ya, Simpan' });
    await expect(yaSimpanButton).toBeEnabled();
    await yaSimpanButton.click();

    // Expected Result 1: Muncul Tampilan "Prestasi Tersimpan"
    await expect(page.getByRole('heading', { name: /Prestasi tersimpan/i })).toBeVisible();

    // Expected Result 2: Perubahan tampilan pada Halaman "Manage"
    await page.getByRole('button', { name: 'Kembali ke Daftar' }).click();
    await expect(
      page.getByRole('heading', { name: 'Kategori Pengalaman Belajar & Rekognisi' })
    ).toBeVisible();

    const newRow = page
      .locator('tbody tr')
      .filter({ hasText: namaKegiatanBaru })
      .filter({ hasText: penyelenggaraBaru })
      .first();
    await expect(newRow).toBeVisible();

    // Expected Result 3: Poin berubah menyesuaikan dengan penambahan pada prestasi
    const totalPoinSesudah = await readTotalPoin(page);
    expect(totalPoinSesudah).toBe(totalPoinSebelum + poinDitambahkan);
  });
});