
import { test, expect, Page, Locator } from "@playwright/test";

// =====================================================
// KONFIGURASI HALAMAN
// =====================================================

const LOMBA_URL = "/admin/manage/lomba";

// Sesuaikan jika route Manage Berita di proyek berbeda.
const BERITA_URL = "/admin/manage/berita";

const JUDUL_LOMBA = `PW-Test-Lomba-${Date.now()}`;

const DATA_LOMBA = {
  title: JUDUL_LOMBA,
  link: "https://example.com/daftar",
};

// =====================================================
// HELPER
// =====================================================

// Membuka halaman Manage Lomba.
async function bukaManageLomba(page: Page) {
  await page.goto(LOMBA_URL);

  await expect(
    page.getByRole("heading", {
      name: /Manajemen Berita & Info Lomba/i,
    })
  ).toBeVisible();
}

// Membuka halaman Manage Berita.
async function bukaManageBerita(page: Page) {
  await page.goto(BERITA_URL);

  await expect(
    page.getByRole("heading", {
      name: /Manajemen Berita RPL/i,
    })
  ).toBeVisible();
}

// Mengambil kartu lomba berdasarkan judul.
// Selector ancestor ini perlu disesuaikan jika struktur HTML kartu berbeda.
async function cariKartuLomba(page: Page, judul: string): Promise<Locator> {
  return page
    .getByText(judul, { exact: true })
    .locator(
      'xpath=ancestor::div[.//button[contains(normalize-space(.), "Edit")]][1]'
    );
}

// Membuat data lomba melalui UI.
async function tambahLomba(page: Page, judul: string) {
  await page.getByRole("button", {
    name: /Tambah Info Lomba/i,
  }).click();

  await page
    .getByPlaceholder(/Contoh: IEEEtreme/i)
    .fill(judul);

  await page.locator('input[type="date"]').fill("2027-06-30");

  await page
    .getByPlaceholder(/https:\/\/contoh.com\/pendaftaran/i)
    .fill("https://example.com/daftar");

  await page.getByRole("button", {
    name: /Simpan & Publikasikan/i,
  }).click();

  await expect(page.getByText(judul, { exact: true })).toBeVisible();
}

// =====================================================
// A-26-A: MELIHAT DAFTAR DATA BERITA
// =====================================================

test("A-26-A - Admin dapat melihat daftar berita", async ({ page }) => {
  await bukaManageBerita(page);

  // Memastikan bagian daftar berita tersedia.
  await expect(
    page.getByText(/Daftar Berita/i)
  ).toBeVisible();

  // Memastikan minimal satu tautan baca berita ditampilkan.
  await expect(
    page.getByRole("link", {
      name: /Baca selengkapnya/i,
    }).first()
  ).toBeVisible();
});

// =====================================================
// A-27-A: MELAKUKAN SCRAPING DATA BERITA
// =====================================================

test("A-27-A - Admin dapat menjalankan scraping berita", async ({ page }) => {
  await bukaManageBerita(page);

  // Kolom jumlah berita.
  const jumlahBerita = page.locator('input[type="number"]');

  await expect(jumlahBerita).toBeVisible();
  await jumlahBerita.fill("5");

  // Menjalankan scraping.
  await page.getByRole("button", {
    name: /Mulai Scraping/i,
  }).click();

  // Memastikan tombol atau proses memberikan respons.
  await expect(
    page.getByText(/Progres Scraper Berita/i)
  ).toBeVisible();

  // Tunggu proses selesai atau tampilkan timeout jika terlalu lama.
  // Status akhir perlu disesuaikan dengan implementasi komponen.
  await expect(
    page.getByRole("button", {
      name: /Mulai Scraping/i,
    })
  ).toBeEnabled({ timeout: 120000 });
});

// =====================================================
// A-11-A: MELIHAT DAFTAR LOMBA
// =====================================================

test("A-11-A - Admin dapat melihat daftar lomba", async ({ page }) => {
  await bukaManageLomba(page);

  // Memastikan daftar lomba memiliki minimal satu data.
  const tombolEdit = page.getByRole("button", {
    name: /^Edit$/i,
  });

  await expect(tombolEdit.first()).toBeVisible();

  // Memastikan tombol tambah lomba tersedia.
  await expect(
    page.getByRole("button", {
      name: /Tambah Info Lomba/i,
    })
  ).toBeVisible();
});

// =====================================================
// A-10-A: MEMBUAT LOMBA
// =====================================================

test("A-10-A - Admin dapat membuat lomba", async ({ page }) => {
  await bukaManageLomba(page);

  await tambahLomba(page, JUDUL_LOMBA);

  // Memastikan data baru tampil.
  await expect(
    page.getByText(JUDUL_LOMBA, { exact: true })
  ).toBeVisible();
});

// =====================================================
// A-17-A: MEMBUKA LINK LOMBA
// =====================================================

test("A-17-A - Admin dapat membuka link lomba", async ({ page }) => {
  await bukaManageLomba(page);

  // Ambil tautan lomba pertama yang tersedia.
  const linkLomba = page.locator('a[href^="http"]').first();

  await expect(linkLomba).toBeVisible();

  const urlTujuan = await linkLomba.getAttribute("href");

  expect(urlTujuan).toMatch(/^https?:\/\//);

  // Jika link dibuka pada tab baru, verifikasi halaman baru.
  const [halamanBaru] = await Promise.all([
    page.waitForEvent("popup"),
    linkLomba.click(),
  ]);

  await halamanBaru.waitForLoadState("domcontentloaded");

  expect(halamanBaru.url()).toBe(urlTujuan);
});

// =====================================================
// A-14-A: MEMFILTER DAFTAR LOMBA
// =====================================================

test("A-14-A - Admin dapat memfilter daftar lomba", async ({ page }) => {
  await bukaManageLomba(page);

  // Ambil tombol filter yang tersedia pada halaman.
  // Screenshot menunjukkan beberapa pilihan filter berbentuk tab.
  const tombolSemua = page.getByRole("button", {
    name: /^Semua$/i,
  });

  await expect(tombolSemua).toBeVisible();

  // Klik filter Semua.
  await tombolSemua.click();

  // Memastikan halaman tetap menampilkan daftar lomba.
  await expect(
    page.getByRole("button", {
      name: /^Edit$/i,
    }).first()
  ).toBeVisible();
});

// =====================================================
// A-16-A: MENGATUR VISIBILITAS LOMBA
// =====================================================

test("A-16-A - Admin dapat mengatur visibilitas lomba", async ({ page }) => {
  await bukaManageLomba(page);

  // Ambil kontrol visibilitas pada kartu pertama.
  const toggle = page.getByRole("switch").first();

  await expect(toggle).toBeVisible();

  const statusAwal = await toggle.getAttribute("aria-checked");

  // Ubah status visibilitas.
  await toggle.click();

  await expect(toggle).toHaveAttribute(
    "aria-checked",
    statusAwal === "true" ? "false" : "true"
  );
});

// =====================================================
// A-13-A: MENGHAPUS LOMBA
// =====================================================

test("A-13-A - Admin dapat menghapus lomba", async ({ page }) => {
  await bukaManageLomba(page);

  // Buat data khusus pengujian agar tidak menghapus data asli.
  const judulHapus = `PW-Delete-${Date.now()}`;

  await tambahLomba(page, judulHapus);

  const kartu = await cariKartuLomba(page, judulHapus);

  await kartu.getByRole("button", {
    name: /Hapus/i,
  }).click();

  // Konfirmasi penghapusan.
  await expect(
    page.getByText(/Hapus Info Lomba/i)
  ).toBeVisible();

  await page.getByRole("button", {
    name: /Ya, Hapus/i,
  }).click();

  // Memastikan data sudah tidak tersedia.
  await expect(
    page.getByText(judulHapus, { exact: true })
  ).toHaveCount(0);
});

// =====================================================
// A-12-A: MENGEDIT LOMBA
// =====================================================

test("A-12-A - Admin dapat mengedit lomba", async ({ page }) => {
  await bukaManageLomba(page);

  // Buat data khusus pengujian.
  const judulAwal = `PW-Edit-${Date.now()}`;
  const judulBaru = `${judulAwal}-Revisi`;

  await tambahLomba(page, judulAwal);

  const kartu = await cariKartuLomba(page, judulAwal);

  await kartu.getByRole("button", {
    name: /^Edit$/i,
  }).click();

  // Ubah judul pada form edit.
  await page
    .getByPlaceholder(/Contoh: IEEEtreme/i)
    .fill(judulBaru);

  await page.getByRole("button", {
    name: /Simpan & Publikasikan/i,
  }).click();

  // Memastikan perubahan berhasil disimpan.
  await expect(
    page.getByText(judulBaru, { exact: true })
  ).toBeVisible();
});
