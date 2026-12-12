
import { test, expect } from "@playwright/test";

test.use({
  storageState: "playwright/.auth/mahasiswa.json",
});

test("M-03-A Melihat informasi ringkasan Dashboard", async ({ page }) => {
  await page.goto("/dashboard");

  // 1. Memastikan sapaan mahasiswa tampil
  await expect(
    page.getByRole("heading", { name: /^Halo,/ })
  ).toBeVisible();

  // 2. Memastikan informasi angkatan dan NIM tampil
  await expect(page.getByText(/Angkatan/)).toBeVisible();
  await expect(page.getByText(/NIM:/)).toBeVisible();

  // 3. Memastikan total poin dan target poin tampil
  await expect(
    page.getByText("Total Poin", { exact: true })
  ).toBeVisible();

  await expect(page.getByText(/Target:/)).toBeVisible();

  // 4. Memastikan rekapitulasi pengalaman belajar dan prestasi tampil
  await expect(
    page.getByRole("heading", {
      name: "Rekapitulasi Pengalaman Belajar & Prestasi",
    })
  ).toBeVisible();

  // 5. Memastikan informasi kegiatan tampil
  await expect(page.getByText(/\d+ Kegiatan/).first()).toBeVisible();
});
