
import { test, expect } from "@playwright/test";

test.describe("Pengujian Login Admin Arcova", () => {
  test.use({
    storageState: "playwright/.auth/admin.json",
  });

  test("A-01-A - Melakukan autentikasi melalui SSO", async ({ page }) => {
    // Buka aplikasi menggunakan session admin
    await page.goto("/");

    // Pastikan pengguna tidak kembali ke halaman login
    await expect(page).not.toHaveURL(/login/i);

    // Pastikan aplikasi berhasil ditampilkan
    await expect(page.locator("body")).not.toBeEmpty();
  });
});

test.describe("Pengujian Login Mahasiswa Arcova", () => {
  test.use({
    storageState: "playwright/.auth/mahasiswa.json",
  });

  test("M-02-A - Login menggunakan akun mahasiswa", async ({ page }) => {
    // Buka Dashboard menggunakan session mahasiswa
    await page.goto("/dashboard");

    // Pastikan tidak diarahkan kembali ke halaman login
    await expect(page).not.toHaveURL(/login/i);

    // Pastikan Dashboard menampilkan identitas mahasiswa
    await expect(
      page.getByRole("heading", { name: /^Halo,/ })
    ).toBeVisible();
  });
});
