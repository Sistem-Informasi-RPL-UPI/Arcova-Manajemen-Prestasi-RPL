import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import {
  test,
  expect,
  type Locator,
  type Page,
  type TestInfo,
} from '@playwright/test';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env.local'), override: true });

test.use({
  baseURL: process.env.BASE_URL?.trim() || 'http://localhost:3000',
});

const SCREENSHOT_DIR = path.join(process.cwd(), 'test-results', 'screenshots');

const TARGET_CATEGORY_NAME = 'Jabatan dalam Organisasi';

// Data pengujian A-06 (Menambahkan Form)
const NEW_FIELD_TITLE = 'Kebergunaan untuk Masyarakat';
const NEW_FIELD_OPTIONS = ['Berguna', 'Kurang Berguna'];

// Data pengujian A-07 (Mengedit Form)
const ORIGINAL_FIELD_TITLE = 'Nama Organisasi';
const EDITED_FIELD_TITLE = 'Nama Organisasi/UKM';

// Data pengujian A-08 (Menghapus Form)
const DELETED_FIELD_TITLE = 'Surat Ketetapan (SK) Kepengurusan';

/**
 * Mengambil ID Test Case (contoh: "A-06") dari judul test untuk penamaan screenshot.
 */
function extractTestCaseId(title: string): string {
  const match = title.match(/^([A-Z]+-\d+)/);
  return match ? match[1] : title.replace(/[^a-zA-Z0-9-_]/g, '_');
}

/**
 * Login melalui alur SSO SACIBIRU.
 */
async function loginWithSso(
  page: Page,
  email: string,
  password: string
): Promise<void> {
  await page.goto('/login');
  await expect(
    page.getByRole('heading', { name: 'Masuk ke Akun Anda' })
  ).toBeVisible();

  const ssoButton = page.getByRole('button', { name: 'Masuk menggunakan SSO' });
  await expect(ssoButton).toBeVisible();
  await expect(ssoButton).toBeEnabled();
  await ssoButton.click();

  await expect(page.getByRole('img', { name: 'SACIBIRU' })).toBeVisible();

  const identifierInput = page.getByRole('textbox', {
    name: 'Email UPI atau NIP',
  });
  const passwordInput = page.getByRole('textbox', { name: 'Kata sandi' });
  const ssoSubmitButton = page.getByRole('button', {
    name: 'Masuk',
    exact: true,
  });

  await expect(identifierInput).toBeVisible();
  await expect(passwordInput).toBeVisible();
  await expect(ssoSubmitButton).toBeEnabled();

  await identifierInput.fill(email);
  await expect(identifierInput).toHaveValue(email);

  await passwordInput.fill(password);
  await expect(passwordInput).toHaveValue(password);

  await ssoSubmitButton.click();
}

/**
 * Login sebagai Admin dan pastikan diarahkan ke halaman Admin Manage Prestasi.
 */
async function loginAsAdmin(page: Page): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL?.trim() || 'admin.rpl@upi.edu';
  const adminPassword = process.env.ADMIN_PASSWORD || 'RplCibiru2026!';

  await loginWithSso(page, adminEmail, adminPassword);

  await expect(page).toHaveURL(/\/admin\/manage\/prestasi/);
  await expect(
    page.getByRole('navigation', { name: 'Navigasi Admin' })
  ).toBeVisible();
}

/**
 * Navigasi ke halaman "Manage Prestasi" Admin dan tunggu daftar kategori selesai dimuat.
 */
async function navigateToAdminManagePrestasi(page: Page): Promise<void> {
  const adminNav = page.getByRole('navigation', { name: 'Navigasi Admin' });
  await expect(adminNav).toBeVisible();

  const managePrestasiLink = adminNav.getByRole('link', {
    name: 'Manage Prestasi',
    exact: true,
  });
  await expect(managePrestasiLink).toBeVisible();
  await managePrestasiLink.click();

  await expect(page).toHaveURL(/\/admin\/manage\/prestasi/);
  await expect(
    page.getByRole('heading', { name: 'Manajemen Group & Kategori Prestasi' })
  ).toBeVisible();

  // Tunggu data kategori dari API selesai dimuat (bukan skeleton)
  await expect(
    page
      .getByRole('heading', {
        level: 3,
        name: TARGET_CATEGORY_NAME,
        exact: true,
      })
      .first()
  ).toBeVisible();
}

/**
 * Mengambil kartu kategori berdasarkan nama kategori (component/admin-kategori/CategoryCard.tsx).
 */
function getCategoryCard(page: Page, categoryName: string): Locator {
  return page
    .locator('main section > div div')
    .filter({
      has: page.getByRole('heading', {
        level: 3,
        name: categoryName,
        exact: true,
      }),
    })
    .filter({
      has: page.locator('button[title="Hapus Kategori"]'),
    })
    .last();
}

/**
 * Membuka halaman Form Builder untuk kategori target ("Jabatan dalam Organisasi").
 */
async function openFormBuilderForCategory(
  page: Page,
  categoryName: string
): Promise<void> {
  const categoryCard = getCategoryCard(page, categoryName);
  await expect(categoryCard).toBeVisible();

  // Tombol Manage (ikon SlidersHorizontal di sebelah tombol Hapus Kategori)
  const manageButton = categoryCard
    .locator('button')
    .filter({ has: page.locator('svg.lucide-sliders-horizontal') });

  await expect(manageButton).toBeVisible();
  await expect(manageButton).toBeEnabled();
  await manageButton.click();

  await expect(page).toHaveURL(/\/admin\/form-builder\?/);
  await expect(
    page.getByRole('heading', { name: 'Informasi Form' })
  ).toBeVisible();
  await expect(page.locator('#category-title')).toHaveValue(categoryName);
}

/**
 * Memastikan kartu field dengan judul tertentu berada dalam mode aktif (expanded)
 * dan mengembalikan locator kartu tersebut beserta input judulnya.
 */
async function focusFieldCardByTitle(
  page: Page,
  fieldTitle: string
): Promise<{ card: Locator; titleInput: Locator }> {
  const collapsedHeading = page.getByRole('heading', {
    level: 3,
    name: fieldTitle,
    exact: true,
  });

  if (await collapsedHeading.isVisible()) {
    await collapsedHeading.click();
  }

  const titleInput = page.getByRole('textbox', { name: 'Judul input' });
  await expect(titleInput).toBeVisible();
  await expect(titleInput).toHaveValue(fieldTitle);

  const card = page
    .locator('section[id^="field-"]')
    .filter({ has: titleInput });

  return { card, titleInput };
}

/**
 * Mengklik tombol "Simpan form" pada SideToolbar, menangani native alert default,
 * dan menunggu redirect kembali ke /admin/manage/prestasi.
 */
async function saveFormAndConfirmDialog(page: Page): Promise<void> {
  const saveButton = page
    .locator('button[aria-label="Simpan form"]:visible')
    .first();
  await expect(saveButton).toBeVisible();
  await expect(saveButton).toBeEnabled();

  const dialogPromise = page.waitForEvent('dialog');
  await saveButton.click();

  const dialog = await dialogPromise;
  expect(dialog.message()).toContain('Kategori berhasil disimpan.');
  await dialog.accept();

  await expect(page).toHaveURL(/\/admin\/manage\/prestasi/);
}

/**
 * Membuka halaman "Manage Prestasi - Mahasiswa" (/manage) pada kategori target
 * dan membuka form pengajuan ("Tambah") untuk memverifikasi struktur form terbaru.
 */
async function openMahasiswaManageForm(
  page: Page,
  categoryName: string
): Promise<boolean> {
  await page.goto('/manage');

  const noPortfolioMessage = page.getByText(
    'Data portofolio belum tersedia untuk akun ini.'
  );
  const categorySectionHeading = page.getByRole('heading', {
    name: 'Kategori Pengalaman Belajar & Rekognisi',
  });

  await expect(noPortfolioMessage.or(categorySectionHeading)).toBeVisible();

  if (await noPortfolioMessage.isVisible()) {
    const mhsEmail = process.env.MAHASISWA_EMAIL?.trim();
    const mhsPassword = process.env.MAHASISWA_PASSWORD;

    if (!mhsEmail || !mhsPassword) {
      return false;
    }

    await loginWithSso(page, mhsEmail, mhsPassword);
    await page.goto('/manage');
    await expect(categorySectionHeading).toBeVisible();
  }

  // Pilih kartu kategori "Jabatan dalam Organisasi"
  const categoryRegion = page.getByRole('region', {
    name: 'Daftar kategori',
  });
  const targetCategoryButton = categoryRegion
    .getByRole('button')
    .filter({ hasText: categoryName })
    .first();

  await expect(targetCategoryButton).toBeVisible();
  await targetCategoryButton.click();

  // Klik tombol Tambah untuk membuka DynamicForm mahasiswa
  const tambahDataButton = page
    .getByRole('button', { name: /tambah/i })
    .first();
  await expect(tambahDataButton).toBeVisible();
  await tambahDataButton.click();

  await expect(
    page.getByRole('heading', { name: 'Informasi Pengalaman Belajar' })
  ).toBeVisible();

  return true;
}

test.describe.serial('Manajemen Form Builder (Admin)', () => {
  test.afterEach(async ({ page }, testInfo: TestInfo) => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    const testCaseId = extractTestCaseId(testInfo.title);
    const statusSuffix = testInfo.status === 'passed' ? 'success' : 'failure';
    const screenshotPath = path.join(
      SCREENSHOT_DIR,
      `${testCaseId}-${statusSuffix}.png`
    );

    await page.screenshot({ path: screenshotPath, fullPage: true });
    await testInfo.attach(`${testCaseId}-${statusSuffix}`, {
      path: screenshotPath,
      contentType: 'image/png',
    });
  });

  test('A-06 - Menambahkan Form', async ({ page }) => {
    // 1. Login sebagai Admin
    await loginAsAdmin(page);

    // 2. Tekan tombol "Manage Prestasi" pada Navbar
    await navigateToAdminManagePrestasi(page);

    // 3 & 4. Fokus pada kategori "Jabatan dalam Organisasi" dan tekan tombol Manage
    await openFormBuilderForCategory(page, TARGET_CATEGORY_NAME);

    // 5. Tekan tombol Tambah pada SideToolbar
    const addFieldButton = page
      .locator('button[aria-label="Tambah pertanyaan"]:visible')
      .first();
    await expect(addFieldButton).toBeVisible();
    await expect(addFieldButton).toBeEnabled();
    await addFieldButton.click();

    // 6 & 7. Fokus pada Judul Input dan isi dengan "Kebergunaan untuk Masyarakat"
    const titleInput = page.getByRole('textbox', { name: 'Judul input' });
    await expect(titleInput).toBeVisible();
    await titleInput.focus();
    await titleInput.fill(NEW_FIELD_TITLE);
    await expect(titleInput).toHaveValue(NEW_FIELD_TITLE);

    const activeFieldCard = page
      .locator('section[id^="field-"]')
      .filter({ has: titleInput })
      .first();

    // 8. Pilih opsi "Dropdown" pada tipe field
    const typeSelectButton = activeFieldCard.locator(
      'button[aria-haspopup="listbox"]'
    );
    await expect(typeSelectButton).toBeVisible();
    await typeSelectButton.click();

    const dropdownOption = activeFieldCard.getByRole('option', {
      name: 'Dropdown',
      exact: true,
    });
    await expect(dropdownOption).toBeVisible();
    await dropdownOption.click();

    // 9 & 10. Klik Tambah Opsi Pilihan dan isi "Berguna" serta "Kurang Berguna"
    const addOptionButton = activeFieldCard.getByRole('button', {
      name: 'Tambah Opsi Pilihan',
    });
    await expect(addOptionButton).toBeVisible();

    for (let i = 0; i < NEW_FIELD_OPTIONS.length; i++) {
      await addOptionButton.click();
      const optionInput = activeFieldCard.getByLabel(`Label opsi ${i + 1}`);
      await expect(optionInput).toBeVisible();
      await optionInput.fill(NEW_FIELD_OPTIONS[i]);
      await expect(optionInput).toHaveValue(NEW_FIELD_OPTIONS[i]);
    }

    // 11. Klik Tombol Simpan Form
    await saveFormAndConfirmDialog(page);

    // Expected Result 2: Perubahan terjadi pada "Manage Prestasi - Mahasiswa"
    const verifiedOnMahasiswa = await openMahasiswaManageForm(
      page,
      TARGET_CATEGORY_NAME
    );

    if (verifiedOnMahasiswa) {
      const mahasiswaSelect = page.locator(`[id="f-${NEW_FIELD_TITLE}"]`);
      await expect(mahasiswaSelect).toBeVisible();
      await expect(
        mahasiswaSelect.locator('option', { hasText: NEW_FIELD_OPTIONS[0] })
      ).toHaveCount(1);
      await expect(
        mahasiswaSelect.locator('option', { hasText: NEW_FIELD_OPTIONS[1] })
      ).toHaveCount(1);
    } else {
      const categoriesRes = await page.request.get('/api/categories');
      expect(categoriesRes.ok()).toBeTruthy();
      const body = await categoriesRes.json();
      const targetCat = body.data?.find(
        (c: { title: string; format: Record<string, unknown> }) =>
          c.title === TARGET_CATEGORY_NAME
      );
      expect(targetCat).toBeDefined();
      expect(targetCat.format[NEW_FIELD_TITLE]).toBeDefined();
    }
  });

  test('A-07 - Mengedit Form', async ({ page }) => {
    // 1. Login sebagai Admin
    await loginAsAdmin(page);

    // 2. Tekan tombol "Manage Prestasi" pada Navbar
    await navigateToAdminManagePrestasi(page);

    // 3 & 4. Fokus pada kategori "Jabatan dalam Organisasi" dan tekan tombol Manage
    await openFormBuilderForCategory(page, TARGET_CATEGORY_NAME);

    // 5. Fokus pada form "Nama Organisasi"
    const { titleInput } = await focusFieldCardByTitle(
      page,
      ORIGINAL_FIELD_TITLE
    );

    // 6. Ganti nama dengan "Nama Organisasi/UKM"
    await titleInput.fill(EDITED_FIELD_TITLE);
    await expect(titleInput).toHaveValue(EDITED_FIELD_TITLE);

    // 7. Klik Tombol Simpan Form
    await saveFormAndConfirmDialog(page);

    // Expected Result 2: Perubahan terjadi pada "Manage Prestasi - Mahasiswa"
    const verifiedOnMahasiswa = await openMahasiswaManageForm(
      page,
      TARGET_CATEGORY_NAME
    );

    if (verifiedOnMahasiswa) {
      await expect(
        page.locator(`[id="f-${EDITED_FIELD_TITLE}"]`)
      ).toBeVisible();
      await expect(
        page.locator(`[id="f-${ORIGINAL_FIELD_TITLE}"]`)
      ).toHaveCount(0);
    } else {
      const categoriesRes = await page.request.get('/api/categories');
      expect(categoriesRes.ok()).toBeTruthy();
      const body = await categoriesRes.json();
      const targetCat = body.data?.find(
        (c: { title: string; format: Record<string, unknown> }) =>
          c.title === TARGET_CATEGORY_NAME
      );
      expect(targetCat).toBeDefined();
      expect(targetCat.format[EDITED_FIELD_TITLE]).toBeDefined();
      expect(targetCat.format[ORIGINAL_FIELD_TITLE]).toBeUndefined();
    }
  });

  test('A-08 - Menghapus Form', async ({ page }) => {
    // 1. Login sebagai Admin
    await loginAsAdmin(page);

    // 2. Tekan tombol "Manage Prestasi" pada Navbar
    await navigateToAdminManagePrestasi(page);

    // 3 & 4. Fokus pada kategori "Jabatan dalam Organisasi" dan tekan tombol Manage
    await openFormBuilderForCategory(page, TARGET_CATEGORY_NAME);

    // 5. Fokus pada form "Surat Ketetapan (SK) Kepengurusan"
    const { card: targetFieldCard } = await focusFieldCardByTitle(
      page,
      DELETED_FIELD_TITLE
    );

    // 6. Klik Tombol Hapus field
    const deleteFieldButton = targetFieldCard.getByRole('button', {
      name: 'Hapus field',
      exact: true,
    });
    await expect(deleteFieldButton).toBeVisible();
    await expect(deleteFieldButton).toBeEnabled();
    await deleteFieldButton.click();

    await expect(
      page.getByRole('heading', {
        level: 3,
        name: DELETED_FIELD_TITLE,
        exact: true,
      })
    ).toHaveCount(0);

    // 7. Klik Tombol Simpan Form
    await saveFormAndConfirmDialog(page);

    // Expected Result 2: Perubahan terjadi pada "Manage Prestasi - Mahasiswa"
    const verifiedOnMahasiswa = await openMahasiswaManageForm(
      page,
      TARGET_CATEGORY_NAME
    );

    if (verifiedOnMahasiswa) {
      await expect(
        page.locator(`[id="f-${DELETED_FIELD_TITLE}"]`)
      ).toHaveCount(0);
    } else {
      const categoriesRes = await page.request.get('/api/categories');
      expect(categoriesRes.ok()).toBeTruthy();
      const body = await categoriesRes.json();
      const targetCat = body.data?.find(
        (c: { title: string; format: Record<string, unknown> }) =>
          c.title === TARGET_CATEGORY_NAME
      );
      expect(targetCat).toBeDefined();
      expect(targetCat.format[DELETED_FIELD_TITLE]).toBeUndefined();
    }
  });
});