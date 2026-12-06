

import { test, expect } from "@playwright/test";

// Judul unik setiap kali test dijalankan
const testTitle = `E2E Testing Manage Lomba ${Date.now()}`;

const posterPng = {
  name: "poster-test.png",
  mimeType: "image/png",
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lXcAAAAASUVORK5CYII=",
    "base64",
  ),
};

test.describe("Pengujian Admin Manage Lomba", () => {
  // TEST 1: Membuka halaman Manage Lomba
  test("Admin berhasil membuka halaman Manage Lomba", async ({ page }) => {
    await page.goto("/admin/manage/lomba");

    await expect(
      page.getByRole("heading", {
        name: "Manajemen Berita & Info Lomba",
      }),
    ).toBeVisible();

    await expect(
      page.getByRole("button", {
        name: /Tambah Info Lomba/i,
      }),
    ).toBeVisible();
  });

  // TEST 2: Membuka dan membatalkan form tambah lomba
  test("Admin dapat membuka dan membatalkan form tambah lomba", async ({
    page,
  }) => {
    await page.goto("/admin/manage/lomba");

    await page.getByRole("button", {
      name: /Tambah Info Lomba/i,
    }).click();

    await expect(
      page.getByRole("heading", {
        name: "Tambah Info Lomba Baru",
      }),
    ).toBeVisible();

    await page.getByRole("button", {
      name: "Batal",
    }).click();

    await expect(
      page.getByRole("heading", {
        name: "Tambah Info Lomba Baru",
      }),
    ).toBeHidden();
  });

  // TEST 3: Validasi setiap kolom wajib
  test("Form menampilkan validasi untuk setiap kolom wajib", async ({
    page,
  }) => {
    await page.goto("/admin/manage/lomba");

    await page.getByRole("button", {
      name: /Tambah Info Lomba/i,
    }).click();

    const simpanButton = page.getByRole("button", {
      name: "Simpan & Publikasikan",
    });

    // Validasi judul
    await simpanButton.click();

    await expect(
      page.getByText("Judul lomba wajib diisi."),
    ).toBeVisible();

    // Validasi tenggat
    await page.getByPlaceholder(/Contoh: IEEEtreme/i)
      .fill("Pengujian Validasi");

    await simpanButton.click();

    await expect(
      page.getByText("Tenggat lomba wajib diisi."),
    ).toBeVisible();

    // Validasi link
    await page.locator('input[type="date"]')
      .fill("2099-12-31");

    await simpanButton.click();

    await expect(
      page.getByText("Link tujuan wajib diisi."),
    ).toBeVisible();
  });

  // TEST 4: Tambah, edit, dan hapus lomba
  test("Admin dapat menambah, mengedit, dan menghapus lomba", async ({
    page,
  }) => {
    await page.goto("/admin/manage/lomba");

    // =========================
    // TAMBAH DATA LOMBA
    // =========================

    await page.getByRole("button", {
      name: /Tambah Info Lomba/i,
    }).click();

    await page.getByPlaceholder(/Contoh: IEEEtreme/i)
      .fill(testTitle);

    await page.locator('input[type="date"]')
      .fill("2099-12-31");

    await page.getByPlaceholder(/https:\/\/contoh.com/i)
      .fill("https://example.com/pendaftaran");

    await page.locator('input[type="file"]')
      .setInputFiles(posterPng);

    await page.getByRole("button", {
      name: "Simpan & Publikasikan",
    }).click();

    // Cari kartu berdasarkan judul
    const lombaCard = page.locator("article").filter({
      has: page.getByRole("heading", {
        name: testTitle,
        exact: true,
      }),
    });

    await expect(lombaCard).toHaveCount(1, {
      timeout: 15000,
    });

    await expect(
      lombaCard.getByText("Draft"),
    ).toBeVisible();

    // Tutup popup notifikasi setelah berhasil menambah lomba
    await page.getByRole("button", {
      name: "Oke",
    }).click();

    // =========================
    // EDIT DATA LOMBA
    // =========================

    await lombaCard.getByRole("button", {
      name: "Edit",
    }).click();

    await expect(
      page.getByRole("heading", {
        name: "Edit Info Lomba",
      }),
    ).toBeVisible();

    const revisedTitle = `${testTitle} Revisi`;

    await page.getByPlaceholder(/Contoh: IEEEtreme/i)
      .fill(revisedTitle);

    await page.getByRole("button", {
      name: "Simpan Perubahan",
    }).click();

    // Tunggu modal edit tertutup
    await expect(
      page.getByRole("heading", {
        name: "Edit Info Lomba",
      }),
    ).toBeHidden({
      timeout: 15000,
    });

    // Tutup popup notifikasi setelah berhasil mengedit lomba
    await page.getByRole("button", {
      name: "Oke",
    }).click();

    // Cari kartu hasil edit
    const revisedCard = page.locator("article").filter({
      has: page.getByRole("heading", {
        name: revisedTitle,
        exact: true,
      }),
    });

    await expect(revisedCard).toHaveCount(1, {
      timeout: 15000,
    });

    // =========================
    // HAPUS DATA LOMBA
    // =========================

    await revisedCard.getByRole("button", {
      name: "Hapus lomba",
    }).click();

    const dialog = page.getByRole("alertdialog");

    await expect(dialog).toBeVisible();

    await expect(
      dialog.getByText(revisedTitle),
    ).toBeVisible();

    await dialog.getByRole("button", {
      name: "Ya, Hapus",
    }).click();

    await expect(revisedCard).toHaveCount(0, {
      timeout: 15000,
    });
  });
});
