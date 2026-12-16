
import { test, expect } from "@playwright/test";

test.describe("Pengujian Admin Manage Dosen", () => {
  test("A-22-A - Menghapus data dosen", async ({ page }) => {
    const dosen = {
      id: "dosen-001",
      full_name: "Asyifa Imanda Septiana, S.Pd., M.Eng.",
      nip: "198901012020122001",
      poins: 0,
      totalPrestasi: 0,
    };

    let daftarDosen = [{ ...dosen }];
    let permintaanHapus = false;

    // Mock API Manage Dosen
    await page.route("**/api/admin/dosen**", async (route) => {
      const request = route.request();

      if (request.method() === "GET") {
        await route.fulfill({
          json: {
            data: {
              items: daftarDosen,
              total: daftarDosen.length,
            },
          },
        });
        return;
      }

      if (request.method() === "DELETE") {
        permintaanHapus = true;
        daftarDosen = [];

        await route.fulfill({
          json: {
            message: "Dosen berhasil dihapus.",
          },
        });
        return;
      }

      await route.continue();
    });

    // Login menggunakan akses Admin pengujian
    await page.goto("/admin/manage/dosen");

    // Memastikan halaman Manage Dosen tampil
    await expect(
      page.getByRole("heading", { name: "Manajemen Dosen" })
    ).toBeVisible();

    // Mencari data dosen yang akan dihapus
    const row = page.getByRole("row").filter({
      hasText: dosen.full_name,
    });

    await expect(row).toBeVisible();

    // Menekan tombol Hapus pada data dosen
    await row.getByRole("button", {
      name: `Hapus ${dosen.full_name}`,
    }).click();

    // Memastikan dialog konfirmasi muncul
    const dialog = page.getByRole("alertdialog");

    await expect(
      dialog.getByRole("heading", {
        name: "Hapus Dosen?",
      })
    ).toBeVisible();

    await expect(dialog).toContainText(dosen.full_name);

    // Mengonfirmasi penghapusan
    await dialog.getByRole("button", {
      name: "Ya, Hapus",
    }).click();

    // Memastikan permintaan DELETE berhasil dipanggil
    await expect.poll(() => permintaanHapus).toBe(true);

    // Memastikan data dosen sudah tidak tampil
    await expect(
      page.getByRole("row").filter({
        hasText: dosen.full_name,
      })
    ).toHaveCount(0);

    await expect(
      page.getByText("Belum ada data.")
    ).toBeVisible();

    // Mengambil screenshot hasil pengujian
    await page.screenshot({
      path: "test-results/A-22-A-manage-dosen.png",
      fullPage: true,
    });
  });
});
