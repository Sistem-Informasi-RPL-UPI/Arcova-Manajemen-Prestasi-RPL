
import { test, expect } from "@playwright/test";

const mahasiswaAwal = {
  id: "mhs-001",
  nim: "2499123456",
  full_name: "Mahasiswa Uji Playwright",
  angkatan: "2024",
  poins: 10,
  totalPrestasi: 2,
};

const mahasiswaEdit = {
  ...mahasiswaAwal,
  full_name: "Mahasiswa Uji Playwright Edit",
};

test.describe("Pengujian Admin Manage Mahasiswa", () => {

  // A-18-A: Membuat data mahasiswa
  test("A-18-A - Membuat data mahasiswa", async ({ page }) => {
    let daftarMahasiswa: typeof mahasiswaAwal[] = [];
    let dataTerkirim: Record<string, string> | undefined;

    await page.route("**/api/admin/mahasiswa**", async (route) => {
      const request = route.request();

      if (request.method() === "GET") {
        await route.fulfill({
          json: {
            data: {
              items: daftarMahasiswa,
              total: daftarMahasiswa.length,
            },
          },
        });
        return;
      }

      if (request.method() === "POST") {
        dataTerkirim = request.postDataJSON();

        daftarMahasiswa = [{
          ...mahasiswaAwal,
          nim: dataTerkirim.nim,
          full_name: dataTerkirim.full_name,
          angkatan: dataTerkirim.angkatan,
        }];

        await route.fulfill({
          status: 201,
          json: { message: "Mahasiswa berhasil ditambahkan." },
        });
        return;
      }

      await route.continue();
    });

    await page.goto("/admin/manage/mahasiswa");

    await expect(
      page.getByRole("heading", { name: "Manajemen Mahasiswa" })
    ).toBeVisible();

    await page.getByRole("button", {
      name: "Tambah Mahasiswa",
    }).click();

    const dialog = page.getByRole("dialog");

    await expect(
      dialog.getByRole("heading", { name: "Tambah Mahasiswa" })
    ).toBeVisible();

    await dialog.locator("#nim").fill("2499123456");
    await dialog.locator("#full_name").fill("Mahasiswa Uji Playwright");
    await dialog.locator("#angkatan").fill("2024");
    await dialog.locator("#password").fill("UjiPlaywright123!");

    await dialog.getByRole("button", { name: "Simpan" }).click();

    await expect.poll(() => dataTerkirim?.nim).toBe("2499123456");

    const row = page.getByRole("row").filter({
      hasText: "2499123456",
    });

    await expect(row).toBeVisible();
    await expect(row).toContainText("Mahasiswa Uji Playwright");

    await page.screenshot({
      path: "test-results/A-18-A-manage-mahasiswa.png",
      fullPage: true,
    });
  });


  // A-19-A: Melihat daftar data mahasiswa
  test("A-19-A - Melihat daftar data mahasiswa", async ({ page }) => {
    await page.route("**/api/admin/mahasiswa**", async (route) => {
      if (route.request().method() === "GET") {
        await route.fulfill({
          json: {
            data: {
              items: [mahasiswaAwal],
              total: 1,
            },
          },
        });
        return;
      }

      await route.continue();
    });

    await page.goto("/admin/manage/mahasiswa");

    await expect(
      page.getByRole("heading", { name: "Manajemen Mahasiswa" })
    ).toBeVisible();

    await expect(page.getByRole("columnheader", { name: "NIM" }))
      .toBeVisible();

    await expect(page.getByRole("columnheader", { name: "Nama" }))
      .toBeVisible();

    await expect(page.getByRole("columnheader", { name: "Angkatan" }))
      .toBeVisible();

    await expect(page.getByRole("columnheader", { name: "Poin" }))
      .toBeVisible();

    await expect(page.getByRole("columnheader", { name: "Prestasi" }))
      .toBeVisible();

    const row = page.getByRole("row").filter({
      hasText: mahasiswaAwal.nim,
    });

    await expect(row).toBeVisible();
    await expect(row).toContainText(mahasiswaAwal.full_name);
    await expect(row).toContainText("2024");
    await expect(row).toContainText("10");
    await expect(row).toContainText("2");

    await page.screenshot({
      path: "test-results/A-19-A-manage-mahasiswa.png",
      fullPage: true,
    });
  });


  // A-20-A: Mengedit data mahasiswa
  test("A-20-A - Mengedit data mahasiswa", async ({ page }) => {
    let daftarMahasiswa = [{ ...mahasiswaAwal }];
    let dataTerkirim: Record<string, string> | undefined;

    await page.route("**/api/admin/mahasiswa**", async (route) => {
      const request = route.request();

      if (request.method() === "GET") {
        await route.fulfill({
          json: {
            data: {
              items: daftarMahasiswa,
              total: daftarMahasiswa.length,
            },
          },
        });
        return;
      }

      if (request.method() === "PUT") {
        dataTerkirim = request.postDataJSON();

        daftarMahasiswa = [{
          ...mahasiswaAwal,
          full_name: dataTerkirim.full_name,
          nim: dataTerkirim.nim,
          angkatan: dataTerkirim.angkatan,
        }];

        await route.fulfill({
          json: { message: "Mahasiswa berhasil diperbarui." },
        });
        return;
      }

      await route.continue();
    });

    await page.goto("/admin/manage/mahasiswa");

    const row = page.getByRole("row").filter({
      hasText: mahasiswaAwal.nim,
    });

    await expect(row).toBeVisible();

    await row.getByRole("button", {
      name: "Ubah Mahasiswa Uji Playwright",
    }).click();

    const dialog = page.getByRole("dialog");

    await expect(
      dialog.getByRole("heading", { name: "Ubah Mahasiswa" })
    ).toBeVisible();

    await expect(dialog.locator("#nim")).toHaveValue("2499123456");

    await dialog.locator("#full_name").fill(
      "Mahasiswa Uji Playwright Edit"
    );

    await dialog.getByRole("button", { name: "Simpan" }).click();

    await expect.poll(() => dataTerkirim?.full_name)
      .toBe("Mahasiswa Uji Playwright Edit");

    const updatedRow = page.getByRole("row").filter({
      hasText: mahasiswaAwal.nim,
    });

    await expect(updatedRow).toContainText(
      "Mahasiswa Uji Playwright Edit"
    );

    await page.screenshot({
      path: "test-results/A-20-A-manage-mahasiswa.png",
      fullPage: true,
    });
  });


  // A-21-A: Menghapus data mahasiswa
  test("A-21-A - Menghapus data mahasiswa", async ({ page }) => {
    let daftarMahasiswa = [{ ...mahasiswaAwal }];
    let permintaanHapus = false;

    await page.route("**/api/admin/mahasiswa**", async (route) => {
      const request = route.request();

      if (request.method() === "GET") {
        await route.fulfill({
          json: {
            data: {
              items: daftarMahasiswa,
              total: daftarMahasiswa.length,
            },
          },
        });
        return;
      }

      if (request.method() === "DELETE") {
        permintaanHapus = true;
        daftarMahasiswa = [];

        await route.fulfill({
          json: { message: "Mahasiswa berhasil dihapus." },
        });
        return;
      }

      await route.continue();
    });

    await page.goto("/admin/manage/mahasiswa");

    const row = page.getByRole("row").filter({
      hasText: mahasiswaAwal.nim,
    });

    await expect(row).toBeVisible();

    await row.getByRole("button", {
      name: "Hapus Mahasiswa Uji Playwright",
    }).click();

    const dialog = page.getByRole("alertdialog");

    await expect(
      dialog.getByRole("heading", { name: "Hapus Mahasiswa?" })
    ).toBeVisible();

    await expect(dialog).toContainText("Mahasiswa Uji Playwright");

    await dialog.getByRole("button", {
      name: "Ya, Hapus",
    }).click();

    await expect.poll(() => permintaanHapus).toBe(true);

    await expect(
      page.getByText("Belum ada data.")
    ).toBeVisible();

    await expect(
      page.getByRole("row").filter({
        hasText: mahasiswaAwal.nim,
      })
    ).toHaveCount(0);

    await page.screenshot({
      path: "test-results/A-21-A-manage-mahasiswa.png",
      fullPage: true,
    });
  });

});
