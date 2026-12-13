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

// Jalankan berurutan tanpa retry otomatis agar data CRUD di database tetap bersih
test.describe.configure({ mode: 'serial', retries: 0 });

const SCREENSHOT_DIR = path.join(process.cwd(), 'test-results', 'screenshots');

const NEW_GROUP_NAME = 'Pengalaman Belajar dari Program Khusus';
const EDITED_GROUP_NAME = 'Pengalaman Belajar dari Program Khusus Kampus';
const TARGET_FESTIVAL_GROUP = 'Pengalaman Belajar dan Prestasi dari Festival';
const NEW_CATEGORY_NAME = 'Pengalaman Belajar dari Festival Kampus';

function extractTestCaseId(title: string): string {
  const match = title.match(/^([A-Z]+-\d+)/);
  return match ? match[1] : title.replace(/[^a-zA-Z0-9-_]/g, '_');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Mengklik tombol aksi, menunggu dialog alert muncul secara sinkron,
 * memverifikasi pesan sukses, lalu menerima (accept) dialog tersebut.
 */
async function clickAndAcceptSuccessDialog(
  page: Page,
  triggerButton: Locator,
  expectedPattern: RegExp
): Promise<void> {
  const dialogPromise = page.waitForEvent('dialog');
  await triggerButton.click();

  const dialog = await dialogPromise;
  expect(dialog.message()).toMatch(expectedPattern);
  await dialog.accept();
}

/**
 * Login sebagai Admin melalui alur SSO SACIBIRU.
 */
async function loginAsAdmin(page: Page): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL?.trim() ?? '';
  const adminPassword = process.env.ADMIN_PASSWORD ?? '';

  if (!adminEmail || !adminPassword) {
    throw new Error(
      'Environment variable ADMIN_EMAIL dan ADMIN_PASSWORD wajib diisi pada file .env sebelum menjalankan pengujian.'
    );
  }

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

  await identifierInput.fill(adminEmail);
  await expect(identifierInput).toHaveValue(adminEmail);

  await passwordInput.fill(adminPassword);
  await expect(passwordInput).toHaveValue(adminPassword);

  await ssoSubmitButton.click();

  await expect(page).toHaveURL(/\/admin\/manage\/prestasi/);
  await expect(
    page.getByRole('navigation', { name: 'Navigasi Admin' })
  ).toBeVisible();
}

/**
 * Navigasi ke halaman "Manage Prestasi" dan menunggu daftar group (h2) selesai dimuat.
 */
async function navigateToManagePrestasi(page: Page): Promise<void> {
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

  await expect(
    page
      .getByRole('heading', {
        level: 2,
        name: TARGET_FESTIVAL_GROUP,
        exact: true,
      })
      .first()
  ).toBeVisible();
}

function getGroupCard(page: Page, groupName: string): Locator {
  return page
    .locator('main section > div')
    .filter({
      has: page.getByRole('heading', { level: 2, name: groupName, exact: true }),
    })
    .first();
}

function getCategoryCard(groupCard: Locator, categoryName: string): Locator {
  const page = groupCard.page();

  return groupCard
    .locator('> div > div')
    .filter({
      has: page.getByRole('heading', {
        level: 3,
        name: categoryName,
        exact: true,
      }),
    })
    .filter({
      has: page.getByRole('button', { name: 'Hapus Kategori' }),
    });
}

async function ensureGroupExists(page: Page, groupName: string): Promise<void> {
  const groupHeading = page.getByRole('heading', {
    level: 2,
    name: groupName,
    exact: true,
  });
  if ((await groupHeading.count()) > 0) {
    await expect(groupHeading.first()).toBeVisible();
    return;
  }

  const addGroupButton = page.getByRole('button', { name: 'Tambah Group Baru' });
  await expect(addGroupButton).toBeEnabled();
  await addGroupButton.click();

  const groupInput = page.getByPlaceholder('Masukkan nama group...');
  await expect(groupInput).toBeVisible();
  await groupInput.fill(groupName);

  const saveButton = page.getByRole('button', { name: 'Simpan', exact: true });
  await clickAndAcceptSuccessDialog(
    page,
    saveButton,
    /Group berhasil ditambahkan/i
  );

  await expect(groupInput).toBeHidden();
  await expect(groupHeading.first()).toBeVisible();
}

async function ensureCategoryExists(
  page: Page,
  groupCard: Locator,
  categoryName: string
): Promise<void> {
  const categoryHeading = groupCard.getByRole('heading', {
    level: 3,
    name: categoryName,
    exact: true,
  });
  if ((await categoryHeading.count()) > 0) {
    await expect(categoryHeading.first()).toBeVisible();
    return;
  }

  const addCategoryButton = groupCard.getByRole('button', {
    name: 'Tambah Kategori',
  });
  await expect(addCategoryButton).toBeEnabled();
  await addCategoryButton.click();

  const categoryInput = groupCard.getByPlaceholder('Masukkan nama kategori...');
  await expect(categoryInput).toBeVisible();
  await categoryInput.fill(categoryName);

  const saveButton = groupCard.getByRole('button', {
    name: 'Simpan',
    exact: true,
  });
  await clickAndAcceptSuccessDialog(
    page,
    saveButton,
    /Kategori berhasil ditambahkan/i
  );

  await expect(categoryInput).toBeHidden();
  await expect(categoryHeading.first()).toBeVisible();
}

test.describe('Manajemen Group & Kategori Prestasi (Admin)', () => {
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

  test('A-02 - Menambahkan group baru', async ({ page }) => {
    await loginAsAdmin(page);
    await navigateToManagePrestasi(page);

    const existingCount = await page
      .getByRole('heading', { level: 2, name: NEW_GROUP_NAME, exact: true })
      .count();

    const tambahGroupButton = page.getByRole('button', {
      name: 'Tambah Group Baru',
    });
    await expect(tambahGroupButton).toBeVisible();
    await expect(tambahGroupButton).toBeEnabled();
    await tambahGroupButton.click();

    const groupInput = page.getByPlaceholder('Masukkan nama group...');
    await expect(groupInput).toBeVisible();
    await groupInput.focus();
    await groupInput.fill(NEW_GROUP_NAME);
    await expect(groupInput).toHaveValue(NEW_GROUP_NAME);

    const simpanButton = page.getByRole('button', {
      name: 'Simpan',
      exact: true,
    });
    await expect(simpanButton).toBeEnabled();

    await clickAndAcceptSuccessDialog(
      page,
      simpanButton,
      /Group berhasil ditambahkan/i
    );
    await expect(groupInput).toBeHidden();

    await expect(
      page.getByRole('heading', { level: 2, name: NEW_GROUP_NAME, exact: true })
    ).toHaveCount(existingCount + 1);
  });

  test('A-03 - Mengedit Group', async ({ page }) => {
    await loginAsAdmin(page);
    await navigateToManagePrestasi(page);

    await ensureGroupExists(page, NEW_GROUP_NAME);

    const existingEditedCount = await page
      .getByRole('heading', { level: 2, name: EDITED_GROUP_NAME, exact: true })
      .count();

    const initialGroupCard = getGroupCard(page, NEW_GROUP_NAME);
    await expect(initialGroupCard).toBeVisible();

    const groupCode = (
      await initialGroupCard.locator('span').first().innerText()
    ).trim();
    const lockedGroupCard = page
      .locator('main section > div')
      .filter({
        has: page.locator('span', {
          hasText: new RegExp(`^${escapeRegExp(groupCode)}$`),
        }),
      })
      .first();

    const editGroupButton = lockedGroupCard.getByRole('button', {
      name: 'Edit Group',
    });
    await expect(editGroupButton).toBeVisible();
    await expect(editGroupButton).toBeEnabled();
    await editGroupButton.click();

    const editInput = lockedGroupCard.getByPlaceholder('Masukkan nama group...');
    await expect(editInput).toBeVisible();
    await editInput.focus();
    await editInput.fill(EDITED_GROUP_NAME);
    await expect(editInput).toHaveValue(EDITED_GROUP_NAME);

    const checkSaveButton = lockedGroupCard.getByRole('button', {
      name: 'Simpan',
      exact: true,
    });
    await expect(checkSaveButton).toBeEnabled();

    await clickAndAcceptSuccessDialog(
      page,
      checkSaveButton,
      /Group berhasil/i
    );
    await expect(editInput).toBeHidden();

    await expect(
      lockedGroupCard.getByRole('heading', {
        level: 2,
        name: EDITED_GROUP_NAME,
        exact: true,
      })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 2, name: EDITED_GROUP_NAME, exact: true })
    ).toHaveCount(existingEditedCount + 1);
  });

  test('A-04 - Menghapus group', async ({ page }) => {
    // 1. Login sebagai Admin
    await loginAsAdmin(page);

    // 2. Tekan tombol "Manage Prestasi" pada Navbar
    await navigateToManagePrestasi(page);

    // Pastikan grup target hasil A-03 ("Pengalaman Belajar dari Program Khusus Kampus") tersedia untuk dihapus
    await ensureGroupExists(page, EDITED_GROUP_NAME);

    const initialGroupCount = await page
      .getByRole('heading', { level: 2, name: EDITED_GROUP_NAME, exact: true })
      .count();

    // 3. Fokus pada grup target
    const targetGroupCard = getGroupCard(page, EDITED_GROUP_NAME);
    await expect(targetGroupCard).toBeVisible();

    // 4. Tekan tombol Hapus
    const deleteGroupButton = targetGroupCard.getByRole('button', {
      name: 'Hapus Group',
    });
    await expect(deleteGroupButton).toBeVisible();
    await expect(deleteGroupButton).toBeEnabled();
    await deleteGroupButton.click();

    // 5. Tekan tombol "Ya, Hapus" pada dialog konfirmasi
    const confirmHeading = page.getByRole('heading', {
      name: 'Hapus Group?',
      exact: true,
    });
    await expect(confirmHeading).toBeVisible();

    const confirmDeleteButton = page.getByRole('button', {
      name: 'Ya, Hapus',
      exact: true,
    });
    await expect(confirmDeleteButton).toBeEnabled();

    // Expected Result 1: Penghapusan berhasil disimpan (API DELETE sukses & alert konfirmasi muncul)
    const deleteResponsePromise = page.waitForResponse(
      (res) =>
        res.url().includes('/api/admin/groups/') &&
        res.request().method() === 'DELETE'
    );

    await clickAndAcceptSuccessDialog(
      page,
      confirmDeleteButton,
      /Group berhasil dihapus/i
    );

    const deleteResponse = await deleteResponsePromise;
    expect(deleteResponse.ok()).toBeTruthy();

    // Expected Result 2: Perubahan tampil pada Halaman "Manage Prestasi"
    await expect(confirmHeading).toBeHidden();
    await expect(page).toHaveURL(/\/admin\/manage\/prestasi/);
    await expect(
      page.getByRole('heading', { level: 2, name: EDITED_GROUP_NAME, exact: true })
    ).toHaveCount(initialGroupCount - 1);

    // Pastikan perubahan tetap tampil setelah halaman dimuat ulang
    await page.reload();
    await expect(
      page
        .getByRole('heading', {
          level: 2,
          name: TARGET_FESTIVAL_GROUP,
          exact: true,
        })
        .first()
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 2, name: EDITED_GROUP_NAME, exact: true })
    ).toHaveCount(initialGroupCount - 1);
  });

  test('A-06 - Menambahkan kategori', async ({ page }) => {
    await loginAsAdmin(page);
    await navigateToManagePrestasi(page);

    const festivalGroupCard = getGroupCard(page, TARGET_FESTIVAL_GROUP);
    await expect(festivalGroupCard).toBeVisible();

    const tambahKategoriButton = festivalGroupCard.getByRole('button', {
      name: 'Tambah Kategori',
    });
    await expect(tambahKategoriButton).toBeVisible();
    await expect(tambahKategoriButton).toBeEnabled();
    await tambahKategoriButton.click();

    const categoryInput = festivalGroupCard.getByPlaceholder(
      'Masukkan nama kategori...'
    );
    await expect(categoryInput).toBeVisible();
    await categoryInput.focus();
    await categoryInput.fill(NEW_CATEGORY_NAME);
    await expect(categoryInput).toHaveValue(NEW_CATEGORY_NAME);

    const simpanButton = festivalGroupCard.getByRole('button', {
      name: 'Simpan',
      exact: true,
    });
    await expect(simpanButton).toBeEnabled();

    await clickAndAcceptSuccessDialog(
      page,
      simpanButton,
      /Kategori berhasil ditambahkan/i
    );
    await expect(categoryInput).toBeHidden();

    const createdCategoryCard = getCategoryCard(
      festivalGroupCard,
      NEW_CATEGORY_NAME
    );
    await expect(createdCategoryCard).toBeVisible();
    await expect(
      createdCategoryCard.getByRole('heading', {
        level: 3,
        name: NEW_CATEGORY_NAME,
        exact: true,
      })
    ).toBeVisible();
  });

  test('A-08 - Menghapus kategori', async ({ page }) => {
    await loginAsAdmin(page);
    await navigateToManagePrestasi(page);

    const festivalGroupCard = getGroupCard(page, TARGET_FESTIVAL_GROUP);
    await expect(festivalGroupCard).toBeVisible();

    await ensureCategoryExists(page, festivalGroupCard, NEW_CATEGORY_NAME);

    const initialCategoryCount = await festivalGroupCard
      .getByRole('heading', {
        level: 3,
        name: NEW_CATEGORY_NAME,
        exact: true,
      })
      .count();

    const targetCategoryCard = getCategoryCard(
      festivalGroupCard,
      NEW_CATEGORY_NAME
    );
    await expect(targetCategoryCard).toBeVisible();

    const deleteCategoryButton = targetCategoryCard.getByRole('button', {
      name: 'Hapus Kategori',
    });
    await expect(deleteCategoryButton).toBeVisible();
    await expect(deleteCategoryButton).toBeEnabled();
    await deleteCategoryButton.click();

    const confirmHeading = page.getByRole('heading', {
      name: 'Hapus Kategori?',
      exact: true,
    });
    await expect(confirmHeading).toBeVisible();

    const confirmDeleteButton = page.getByRole('button', {
      name: 'Ya, Hapus',
      exact: true,
    });
    await expect(confirmDeleteButton).toBeEnabled();

    await clickAndAcceptSuccessDialog(
      page,
      confirmDeleteButton,
      /Kategori berhasil dihapus/i
    );
    await expect(confirmHeading).toBeHidden();

    await expect(
      festivalGroupCard.getByRole('heading', {
        level: 3,
        name: NEW_CATEGORY_NAME,
        exact: true,
      })
    ).toHaveCount(initialCategoryCount - 1);
  });
});