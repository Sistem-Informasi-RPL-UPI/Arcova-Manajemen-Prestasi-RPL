
import { test, expect } from "@playwright/test";

const profileId = "10000000-0000-4000-8000-000000000001";
const profileUrl = `/mahasiswa/${profileId}`;

test.describe("Pengujian Profil Mahasiswa", () => {
  test("P-07-A Membuka profil mahasiswa", async ({ page }, testInfo) => {
    await page.goto(profileUrl);

    await expect(page).toHaveURL(new RegExp(`/mahasiswa/${profileId}`));
    await expect(page.locator("h1").first()).toBeVisible();

    await page.screenshot({
      path: testInfo.outputPath("P-07-A-profil-mahasiswa.png"),
      fullPage: true,
    });
  });

  test("P-08-A Melihat informasi ringkasan", async ({ page }, testInfo) => {
    await page.goto(profileUrl);

    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.getByText(/Angkatan/)).toBeVisible();
    await expect(page.getByText(/NIM:/)).toBeVisible();

    await expect(
      page.getByText("Total Poin", { exact: true }).first()
    ).toBeVisible();

    await expect(page.getByText(/Target:/)).toBeVisible();

    await page.screenshot({
      path: testInfo.outputPath("P-08-A-ringkasan-profil.png"),
      fullPage: true,
    });
  });

  test("P-09-A Melihat list poin mahasiswa", async ({ page }, testInfo) => {
    await page.goto(profileUrl);

    await expect(
      page.getByRole("heading", {
        name: "Rekapitulasi Pengalaman Belajar & Prestasi",
      })
    ).toBeVisible();

    await expect(page.getByText(/\d+ Poin/).first()).toBeVisible();
    await expect(page.getByText(/\d+ Kegiatan/).first()).toBeVisible();

    await page.screenshot({
      path: testInfo.outputPath("P-09-A-list-poin.png"),
      fullPage: true,
    });
  });
});
