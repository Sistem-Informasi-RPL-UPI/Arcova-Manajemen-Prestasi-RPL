
import { test, expect } from "@playwright/test";

test.describe("Pengujian Admin Manage Berita", () => {

    test("A-26-A - Melihat daftar data berita", async ({ page }) => {
        await page.goto("/admin/manage/berita");

        // Memastikan halaman berhasil dibuka
        await expect(
            page.getByRole("heading", { name: "Manajemen Berita RPL" })
        ).toBeVisible();

        // Memastikan bagian daftar berita tersedia
        await expect(
            page.getByRole("heading", { name: /^Daftar Berita/ })
        ).toBeVisible();

        // Memastikan minimal satu kartu berita ditampilkan
        const articles = page.locator("article");
        await expect(articles).toHaveCount(10);

        const firstArticle = articles.first();

        // Memastikan informasi berita tersedia
        await expect(firstArticle.locator("h3")).toBeVisible();
        await expect(firstArticle.locator("p")).toBeVisible();

        // Memastikan tautan berita tersedia
        await expect(
            firstArticle.getByRole("link", { name: /Baca Selengkapnya/ })
        ).toBeVisible();

        // Dokumentasi hasil pengujian
        await page.screenshot({
            path: "test-results/A-26-A-manage-berita.png",
            fullPage: true,
        });
    });


    test("A-27-A - Melakukan scraping data berita", async ({ page }) => {
        let receivedLimit: number | undefined;

        // Simulasi respons API scraping.
        await page.route("**/api/scrape", async (route) => {
            receivedLimit = route.request().postDataJSON().limit;

            const progress = [
                {
                    id: "fetch",
                    label: "Mengambil berita dari portal RPL UPI",
                    status: "success",
                    detail: "5 berita berhasil ditemukan.",
                },
                {
                    id: "save",
                    label: "Menyimpan hasil scraping",
                    status: "success",
                    detail: "Data berita berhasil diperbarui.",
                },
            ];

            await route.fulfill({
                status: 200,
                contentType: "application/x-ndjson; charset=utf-8",
                body: progress.map((item) => JSON.stringify(item)).join("\n") + "\n",
            });
        });

        await page.goto("/admin/manage/berita");

        // Memastikan halaman berhasil dibuka.
        await expect(
            page.getByRole("heading", { name: "Manajemen Berita RPL" })
        ).toBeVisible();

        // Mengisi jumlah berita sebanyak 5.
        const limitInput = page.getByRole("spinbutton", {
            name: /Jumlah berita/,
        });

        await limitInput.fill("5");

        // Menjalankan scraping.
        await page.getByRole("button", {
            name: "Mulai Scraping",
        }).click();

        // Memastikan API menerima jumlah berita 5.
        await expect.poll(() => receivedLimit).toBe(5);

        // Memastikan progres scraping ditampilkan.
        await expect(
            page.getByText("Mengambil berita dari portal RPL UPI")
        ).toBeVisible();

        await expect(
            page.getByText("Menyimpan hasil scraping")
        ).toBeVisible();

        // Memastikan proses selesai dengan sukses.
        await expect(page.getByRole("status")).toContainText(
            "Selesai. lib/data.ts sudah diperbarui."
        );

        // Memastikan halaman tetap dapat digunakan.
        await expect(
            page.getByRole("heading", { name: /^Daftar Berita/ })
        ).toBeVisible();

        await page.screenshot({
            path: "test-results/A-27-A-manage-berita.png",
            fullPage: true,
        });
    });
});
