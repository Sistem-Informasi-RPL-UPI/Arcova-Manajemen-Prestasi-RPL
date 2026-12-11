import { test, expect } from "@playwright/test";

const searchFixture = [
  {
    profileId: "playwright-profile-001",
    nim: "2300001",
    fullName: "Najwa Playwright",
    angkatan: "2023",
  },
];

async function mockStudentSearch(page: import("@playwright/test").Page) {
  await page.route("**/api/mahasiswa/search?**", async (route) => {
    const url = new URL(route.request().url());
    const q = (url.searchParams.get("q") ?? "").toLowerCase();
    const data = searchFixture.filter(
      (student) =>
        student.fullName.toLowerCase().includes(q) ||
        student.nim.toLowerCase().includes(q),
    );
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ success: true, data }),
    });
  });
}

test.describe("Landing Page - otomatis", () => {
  test("TC-LND-001-A | landing page dapat ditampilkan", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        name: /Koleksi Portofolio, Rekam Prestasi & Karya Mahasiswa/i,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Top 10 Mahasiswa Berprestasi/i }),
    ).toBeVisible();
    await expect(page.locator("#faq")).toBeVisible();
  });

  test("TC-LND-002-A | pencarian nama dan NIM mahasiswa terdaftar", async ({ page }) => {
    await mockStudentSearch(page);
    await page.goto("/");
    const search = page.getByRole("searchbox", { name: /Cari mahasiswa/i });

    await search.fill("Najwa");
    await expect(page.getByText("Najwa Playwright")).toBeVisible();
    await expect(page.getByText(/NIM 2300001/)).toBeVisible();
    await page.getByRole("link", { name: /Najwa Playwright/ }).click();
    await expect(page).toHaveURL(/\/mahasiswa\/playwright-profile-001$/);

    await page.goto("/");
    await search.fill("2300001");
    await expect(page.getByText("Najwa Playwright")).toBeVisible();
  });

  test("TC-LND-003-A | pencarian mahasiswa yang tidak terdaftar", async ({ page }) => {
    await mockStudentSearch(page);
    await page.goto("/");
    await page.getByRole("searchbox", { name: /Cari mahasiswa/i }).fill("TidakAdaNama");
    await expect(
      page.getByText(/tidak ditemukan/i),
    ).toBeVisible();
  });

  test("TC-LND-004-A | pencarian dengan input kosong tidak menampilkan hasil", async ({ page }) => {
    await mockStudentSearch(page);
    await page.goto("/");
    const search = page.getByRole("searchbox", { name: /Cari mahasiswa/i });
    await search.fill("");
    await expect(page.getByText("Najwa Playwright")).toHaveCount(0);
    await expect(page.locator('[role="search"]')).toBeVisible();
  });

  test("TC-LND-005-A | karakter khusus tidak menyebabkan aplikasi error", async ({ page }) => {
    await mockStudentSearch(page);
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await page.goto("/");
    await page.getByRole("searchbox", { name: /Cari mahasiswa/i }).fill("!@#$%");
    await expect(page.getByText(/tidak ditemukan/i)).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("TC-LND-006-A | batas input pencarian 0, 1, dan minimum 3 karakter", async ({ page }) => {
    await mockStudentSearch(page);
    await page.goto("/");
    const search = page.getByRole("searchbox", { name: /Cari mahasiswa/i });

    await search.fill("");
    await expect(page.locator(".absolute.z-50")).toHaveCount(0);
    await search.fill("N");
    await expect(page.locator(".absolute.z-50")).toHaveCount(0);
    await search.fill("Naj");
    await expect(page.getByText("Najwa Playwright")).toBeVisible();
  });

  test("TC-LND-007-A | daftar Top 10 terurut berdasarkan peringkat", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("#top-10");
    await expect(section).toBeVisible();
    const studentCards = section.locator("a[href^='/mahasiswa/']");
    const count = await studentCards.count();
    expect(count).toBeLessThanOrEqual(10);
    const numbers: number[] = [];
    for (let i = 0; i < count; i++) {
      const text = await studentCards.nth(i).innerText();
      const match = text.match(/#(\d+)/);
      if (match) numbers.push(Number(match[1]));
    }
    expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
  });

  test("TC-LND-008-A | mahasiswa dengan poin sama tidak membuat daftar error", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("#top-10");
    await expect(section).toBeVisible();
    await expect(section.getByRole("heading", { name: /Top 10 Mahasiswa Berprestasi/i })).toBeVisible();
    const pointLabels = await section.locator("span").filter({ hasText: /^\d+ Poin$/ }).allTextContents();
    expect(pointLabels.length).toBeLessThanOrEqual(10);
    // Verifikasi kesetaraan poin antar mahasiswa perlu dataset yang memang memiliki nilai poin sama.
  });

  test("TC-LND-009-A | jumlah item Top 10 tidak melebihi 10", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("#top-10");
    await expect(section).toBeVisible();
    const students = section.locator("a[href^='/mahasiswa/']");
    expect(await students.count()).toBeLessThanOrEqual(10);
    // Nilai 9, 10, dan 11 data perlu disiapkan pada database testing sebelum eksekusi BVA penuh.
  });

  test("TC-LND-010-A | tautan info lomba mengarah ke URL tujuan", async ({ page, context }) => {
    await page.goto("/");
    const links = page.locator("#lomba a[target='_blank']");
    const count = await links.count();
    if (count === 0) {
      test.skip(true, "Tidak ada data lomba tayang pada database saat test dijalankan.");
    }
    const href = await links.first().getAttribute("href");
    expect(href).toBeTruthy();
    expect(href).toMatch(/^https?:\/\//);
    const [popup] = await Promise.all([
      context.waitForEvent("page"),
      links.first().click(),
    ]);
    await expect(popup).toHaveURL(href!);
  });

  test("TC-LND-011-A | tautan berita mengarah ke URL tujuan", async ({ page, context }) => {
    await page.goto("/");
    const links = page.locator("#berita a[target='_blank']");
    const count = await links.count();
    if (count === 0) {
      test.skip(true, "Tidak ada data berita pada landing page saat test dijalankan.");
    }
    const href = await links.first().getAttribute("href");
    expect(href).toBeTruthy();
    expect(href).toMatch(/^https?:\/\//);
    const [popup] = await Promise.all([
      context.waitForEvent("page"),
      links.first().click(),
    ]);
    await expect(popup).toHaveURL(href!);
  });

  test("TC-LND-012-A | FAQ dapat dibuka dan ditutup", async ({ page }) => {
    await page.goto("/");
    const faq = page.locator("#faq details").first();
    await expect(faq).toBeVisible();
    const summary = faq.locator("summary");
    await summary.click();
    await expect(faq).toHaveAttribute("open", "");
    await summary.click();
    await expect(faq).not.toHaveAttribute("open", "");
  });
});
