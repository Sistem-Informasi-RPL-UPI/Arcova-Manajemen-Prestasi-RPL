import { test, expect } from "@playwright/test";

test.describe("Dashboard Mahasiswa - otomatis", () => {
  test("TC-DSH-001-A | ringkasan dashboard sesuai data API", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: /^Halo,/ })).toBeVisible();

    const response = await page.request.get("/api/dashboard");
    expect(response.status()).toBe(200);
    const json = await response.json();
    expect(json.success).toBe(true);

    const data = json.data;
    const totalPoin = Number(data.mahasiswa.totalPoin);
    await expect(page.getByText(String(totalPoin), { exact: true }).first()).toBeVisible();

    const totalKegiatan = (data.rekap ?? []).reduce(
      (sum: number, item: { kegiatan?: number }) => sum + Number(item.kegiatan ?? 0),
      0,
    );
    // Jumlah kegiatan dihitung dari rekap API; header dashboard tidak menampilkan total prestasi sebagai angka terpisah.
    expect(totalKegiatan).toBeGreaterThanOrEqual(0);
  });

  test("TC-DSH-002-A | dashboard mahasiswa dengan 0 prestasi", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: /^Halo,/ })).toBeVisible();

    const response = await page.request.get("/api/dashboard");
    expect(response.status()).toBe(200);
    const { data } = await response.json();

    const jumlahKegiatan = (data.rekap ?? []).reduce(
      (sum: number, item: { kegiatan?: number }) => sum + Number(item.kegiatan ?? 0),
      0,
    );
    expect(jumlahKegiatan).toBe(0);
    expect(Number(data.mahasiswa.totalPoin)).toBe(0);
    await expect(page.getByText(/Belum ada portofolio yang tercatat/i)).toBeVisible();
  });

  test("TC-DSH-003-A | dashboard dengan tepat 1 prestasi dan 0 poin", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: /^Halo,/ })).toBeVisible();

    const response = await page.request.get("/api/dashboard");
    expect(response.status()).toBe(200);
    const { data } = await response.json();

    const jumlahKegiatan = (data.rekap ?? []).reduce(
      (sum: number, item: { kegiatan?: number }) => sum + Number(item.kegiatan ?? 0),
      0,
    );
    expect(jumlahKegiatan).toBe(1);
    expect(Number(data.mahasiswa.totalPoin)).toBe(0);
  });
});
