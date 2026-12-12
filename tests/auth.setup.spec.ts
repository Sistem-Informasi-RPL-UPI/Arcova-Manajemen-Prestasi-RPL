
import { test as setup, expect } from "@playwright/test";
import fs from "node:fs";

setup("Login SSO Admin Arcova", async ({ page }) => {
  fs.mkdirSync("playwright/.auth", { recursive: true });

  await page.goto("/");

  console.log("Silakan login menggunakan akun ADMIN melalui SSO.");

  // Buka browser agar kamu bisa login secara manual
  await page.pause();

  // Pastikan sudah berhasil meninggalkan halaman login
  await expect(page).not.toHaveURL(/login/i, {
    timeout: 60000,
  });

  // Simpan session admin
  await page.context().storageState({
    path: "playwright/.auth/admin.json",
  });

  console.log("Session admin berhasil disimpan.");
});

setup("Login SSO Mahasiswa Arcova", async ({ page }) => {
  await page.goto("/");

  console.log("Silakan login menggunakan akun MAHASISWA melalui SSO.");

  // Login manual menggunakan akun mahasiswa
  await page.pause();

  // Pastikan sudah berhasil meninggalkan halaman login
  await expect(page).not.toHaveURL(/login/i, {
    timeout: 60000,
  });

  // Simpan session mahasiswa
  await page.context().storageState({
    path: "playwright/.auth/mahasiswa.json",
  });

  console.log("Session mahasiswa berhasil disimpan.");
});
