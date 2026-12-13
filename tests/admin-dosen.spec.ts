import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { test, expect, type Page, type TestInfo } from '@playwright/test';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env.local'), override: true });

test.use({
  baseURL: process.env.BASE_URL?.trim() || 'http://localhost:3000',
});

const SCREENSHOT_DIR = path.join(process.cwd(), 'test-results', 'screenshots');

/**
 * Mengambil ID Test Case (contoh: "A-22") dari judul test untuk penamaan screenshot.
 */
function extractTestCaseId(title: string): string {
  const match = title.match(/^([A-Z]+-\d+)/);
  return match ? match[1] : title.replace(/[^a-zA-Z0-9-_]/g, '_');
}

/**
 * Login sebagai Admin melalui alur SSO SACIBIRU:
 * /login -> klik "Masuk menggunakan SSO" -> isi form SACIBIRU -> /auth/callback -> /admin/manage/prestasi
 */
async function loginAsAdmin(page: Page): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL?.trim() ?? '';
  const adminPassword = process.env.ADMIN_PASSWORD ?? '';

  if (!adminEmail || !adminPassword) {
    throw new Error(
      'Environment variable ADMIN_EMAIL dan ADMIN_PASSWORD wajib diisi pada file .env sebelum menjalankan pengujian.'
    );
  }

  // 1. Buka halaman /login aplikasi utama dan klik tombol SSO
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Masuk ke Akun Anda' })).toBeVisible();

  const ssoButton = page.getByRole('button', { name: 'Masuk menggunakan SSO' });
  await expect(ssoButton).toBeVisible();
  await expect(ssoButton).toBeEnabled();
  await ssoButton.click();

  // 2. Isi form autentikasi pada halaman SSO SACIBIRU
  await expect(page.getByRole('img', { name: 'SACIBIRU' })).toBeVisible();

  const identifierInput = page.getByRole('textbox', { name: 'Email UPI atau NIP' });
  const passwordInput = page.getByRole('textbox', { name: 'Kata sandi' });
  const ssoSubmitButton = page.getByRole('button', { name: 'Masuk', exact: true });

  await expect(identifierInput).toBeVisible();
  await expect(passwordInput).toBeVisible();
  await expect(ssoSubmitButton).toBeEnabled();

  await identifierInput.fill(adminEmail);
  await expect(identifierInput).toHaveValue(adminEmail);

  await passwordInput.fill(adminPassword);
  await expect(passwordInput).toHaveValue(adminPassword);

  await ssoSubmitButton.click();

  // 3. Verifikasi redirect kembali ke dashboard Admin setelah callback SSO berhasil
  await expect(page).toHaveURL(/\/admin\/manage\/prestasi/);
  await expect(
    page.getByRole('navigation', { name: 'Navigasi Admin' })
  ).toBeVisible();
}

/**
 * Navigasi ke halaman "Manage Dosen" melalui Navbar Admin (component/TopNavAdmin.tsx).
 */
async function navigateToManageDosen(page: Page): Promise<void> {
  const adminNav = page.getByRole('navigation', { name: 'Navigasi Admin' });
  await expect(adminNav).toBeVisible();

  const manageDosenLink = adminNav.getByRole('link', {
    name: 'Manage Dosen',
    exact: true,
  });
  await expect(manageDosenLink).toBeVisible();
  await manageDosenLink.click();

  await expect(page).toHaveURL(/\/admin\/manage\/dosen/);
  await expect(
    page.getByRole('heading', { name: 'Manajemen Dosen' })
  ).toBeVisible();
}

test.describe('Manajemen Data Dosen (Admin)', () => {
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

  test('A-22 - Membuat data dosen', async ({ page }) => {
    const uniqueSuffix = String(Date.now()).slice(-6);
    const newNip = `199501012026${uniqueSuffix}`;
    const newNamaLengkap = `Dr. Dosen Uji ${uniqueSuffix}, M.Kom.`;

    // 1. Login sebagai Admin
    await loginAsAdmin(page);

    // 2. Tekan tombol "Manage Dosen" pada Navbar
    await navigateToManageDosen(page);

    // 3. Tekan tombol "Tambah Dosen"
    const tambahDosenButton = page.getByRole('button', { name: 'Tambah Dosen' });
    await expect(tambahDosenButton).toBeVisible();
    await expect(tambahDosenButton).toBeEnabled();
    await tambahDosenButton.click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole('heading', { name: 'Tambah Dosen' })
    ).toBeVisible();

    // 4. Isi NIP dan Nama Lengkap
    const nipInput = dialog.getByLabel('NIP');
    const namaInput = dialog.getByLabel('Nama lengkap');

    await expect(nipInput).toBeVisible();
    await expect(namaInput).toBeVisible();

    await nipInput.fill(newNip);
    await expect(nipInput).toHaveValue(newNip);

    await namaInput.fill(newNamaLengkap);
    await expect(namaInput).toHaveValue(newNamaLengkap);

    // 5. Tekan tombol "Simpan"
    const simpanButton = dialog.getByRole('button', { name: 'Simpan', exact: true });
    await expect(simpanButton).toBeEnabled();
    await simpanButton.click();

    // Expected Result 1: Penambahan berhasil disimpan
    await expect(dialog).toBeHidden();

    // Expected Result 2: Perubahan tampil pada halaman "Manage Dosen"
    const searchInput = page.getByPlaceholder('Cari nama atau NIP...');
    await expect(searchInput).toBeVisible();
    await searchInput.fill(newNip);
    await expect(searchInput).toHaveValue(newNip);

    const dosenTable = page.getByRole('table');
    await expect(dosenTable).toBeVisible();

    const createdRow = dosenTable
      .locator('tbody tr')
      .filter({ hasText: newNip })
      .filter({ hasText: newNamaLengkap })
      .first();
    await expect(createdRow).toBeVisible();
  });

  test('A-23 - Melihat daftar data dosen', async ({ page }) => {
    // 1. Login sebagai Admin
    await loginAsAdmin(page);

    // 2. Tekan tombol "Manage Dosen" pada Navbar
    await navigateToManageDosen(page);

    // Expected Result: Data menampilkan seluruh data dosen
    const dosenTable = page.getByRole('table');
    await expect(dosenTable).toBeVisible();
    await expect(
      dosenTable.getByRole('columnheader', { name: 'NIP', exact: true })
    ).toBeVisible();
    await expect(
      dosenTable.getByRole('columnheader', { name: 'Nama', exact: true })
    ).toBeVisible();
    await expect(
      dosenTable.getByRole('columnheader', { name: 'Aksi', exact: true })
    ).toBeVisible();

    const tableRows = dosenTable.locator('tbody tr');
    await expect(tableRows.first()).toBeVisible();
    expect(await tableRows.count()).toBeGreaterThan(0);
    await expect(page.getByText('Belum ada data.')).toBeHidden();
    await expect(page.getByText(/Menampilkan \d+–\d+ dari \d+/)).toBeVisible();
  });

  test('A-24 - Mengedit data dosen', async ({ page }) => {
    const targetDosenName = 'Asyifa Imanda Septiana, S.Pd., M.Eng.';
    const updatedNip = '920190219920228202';

    // 1. Login sebagai Admin
    await loginAsAdmin(page);

    // 2. Tekan tombol "Manage Dosen" pada Navbar
    await navigateToManageDosen(page);

    // 3. Fokus pada "Asyifa Imanda Septiana, S.Pd., M.Eng."
    const searchInput = page.getByPlaceholder('Cari nama atau NIP...');
    await expect(searchInput).toBeVisible();
    await searchInput.fill(targetDosenName);
    await expect(searchInput).toHaveValue(targetDosenName);

    const dosenTable = page.getByRole('table');
    await expect(dosenTable).toBeVisible();

    const targetRow = dosenTable
      .locator('tbody tr')
      .filter({ hasText: targetDosenName })
      .first();
    await expect(targetRow).toBeVisible();

    // 4. Tekan tombol "Ubah"
    const ubahButton = targetRow.getByRole('button', { name: /Ubah/ });
    await expect(ubahButton).toBeVisible();
    await expect(ubahButton).toBeEnabled();
    await ubahButton.click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole('heading', { name: 'Ubah Dosen' })
    ).toBeVisible();

    // 5. Ganti NIP menjadi "920190219920228202" dan simpan perubahan
    const nipInput = dialog.getByLabel('NIP');
    await expect(nipInput).toBeVisible();
    await nipInput.focus();
    await nipInput.fill(updatedNip);
    await expect(nipInput).toHaveValue(updatedNip);

    const simpanButton = dialog.getByRole('button', { name: 'Simpan', exact: true });
    await expect(simpanButton).toBeEnabled();
    await simpanButton.click();

    await expect(dialog).toBeHidden();

    // Bersihkan pencarian agar seluruh daftar data dosen kembali ditampilkan
    await searchInput.fill('');
    await expect(searchInput).toHaveValue('');

    // Expected Result: Data menampilkan seluruh data dosen beserta perubahan NIP
    await expect(dosenTable).toBeVisible();
    const updatedRow = dosenTable
      .locator('tbody tr')
      .filter({ hasText: targetDosenName })
      .filter({ hasText: updatedNip })
      .first();
    await expect(updatedRow).toBeVisible();
    await expect(page.getByText(/Menampilkan \d+–\d+ dari \d+/)).toBeVisible();
  });
});