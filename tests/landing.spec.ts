
import { test, expect } from "@playwright/test";

// Nama mahasiswa harus sesuai dengan data yang tersedia di database.
// Atur melalui environment variable STUDENT_NAME.
const namaMahasiswa = process.env.STUDENT_NAME;

// P-01-A: Melihat tampilan halaman utama
test("P-01-A Melihat tampilan halaman utama", async ({ page }, testInfo) => {
  await page.goto("/");

  await expect(page).toHaveURL("/");

  await expect(
    page.getByRole("heading", {
      name: "Top 10 Mahasiswa Berprestasi",
    })
  ).toBeVisible();

  await expect(
    page.getByRole("heading", {
      name: "Pertanyaan Sering Diajukan",
    })
  ).toBeVisible();

  await page.screenshot({
    path: testInfo.outputPath("P-01-A-landing-page.png"),
    fullPage: true,
  });
});

// P-02-A: Mencari mahasiswa
test("P-02-A Mencari mahasiswa", async ({ page }, testInfo) => {
  test.skip(
    !namaMahasiswa,
    "Atur environment variable STUDENT_NAME dengan nama mahasiswa yang terdaftar."
  );

  await page.goto("/");

  const searchInput = page.locator("#cari-mahasiswa");

  await expect(searchInput).toBeVisible();

  await searchInput.fill(namaMahasiswa!);

  // Menunggu dropdown hasil pencarian muncul
  const searchContainer = searchInput.locator(
    "xpath=ancestor::div[contains(@class,'relative')][1]"
  );

  const hasilPencarian = searchContainer.locator(
    "ul a[href^='/mahasiswa/']"
  );

  await expect(hasilPencarian.first()).toBeVisible({
    timeout: 10000,
  });

  await expect(hasilPencarian.first()).toContainText(namaMahasiswa!);

  // Memastikan tautan profil tersedia
  const linkProfil = await hasilPencarian.first().getAttribute("href");

  expect(linkProfil).toMatch(/^\/mahasiswa\/.+/);

  await page.screenshot({
    path: testInfo.outputPath("P-02-A-hasil-pencarian.png"),
    fullPage: true,
  });

  // Membuka profil mahasiswa
  await hasilPencarian.first().click();

  await expect(page).toHaveURL(/\/mahasiswa\/.+/);

  await expect(page.locator("h1").first()).toBeVisible();
});

// P-03-A: Melihat Top 10 mahasiswa
test("P-03-A Melihat Top 10 mahasiswa", async ({ page }, testInfo) => {
  await page.goto("/");

  const sectionTop10 = page.locator("#top-10");

  await expect(
    sectionTop10.getByRole("heading", {
      name: "Top 10 Mahasiswa Berprestasi",
    })
  ).toBeVisible();

  // Menghitung tautan profil mahasiswa
  const daftarMahasiswa = sectionTop10.locator(
    "a[href^='/mahasiswa/']"
  );

  const jumlahMahasiswa = await daftarMahasiswa.count();

  expect(jumlahMahasiswa).toBeGreaterThan(0);
  expect(jumlahMahasiswa).toBeLessThanOrEqual(10);

  await expect(daftarMahasiswa.first()).toBeVisible();

  await page.screenshot({
    path: testInfo.outputPath("P-03-A-top-10.png"),
    fullPage: true,
  });
});

// P-04-A: Membuka/redirect informasi lomba
test("P-04-A Membuka informasi lomba", async ({
  page,
  context,
}, testInfo) => {
  await page.goto("/");

  const sectionLomba = page.locator("#lomba");

  await expect(
    sectionLomba.getByRole("heading", {
      name: "Info Lomba",
    })
  ).toBeVisible();

  const tombolLomba = sectionLomba.getByRole("link", {
    name: /Lihat Lomba/,
  }).first();

  await expect(tombolLomba).toBeVisible();

  const linkTujuan = await tombolLomba.getAttribute("href");

  expect(linkTujuan).toBeTruthy();

  await expect(tombolLomba).toHaveAttribute("target", "_blank");

  // Memastikan tautan membuka tab baru
  const halamanBaruPromise = context.waitForEvent("page");

  await tombolLomba.click();

  const halamanBaru = await halamanBaruPromise;

  await expect(halamanBaru).toHaveURL(linkTujuan!);

  await page.screenshot({
    path: testInfo.outputPath("P-04-A-info-lomba.png"),
    fullPage: true,
  });

  await halamanBaru.close();
});

// P-05-A: Membuka/redirect berita
test("P-05-A Membuka berita", async ({
  page,
  context,
}, testInfo) => {
  await page.goto("/");

  const sectionBerita = page.locator("#berita");

  await expect(
    sectionBerita.getByRole("heading", {
      name: "Berita RPL",
    })
  ).toBeVisible();

  const tombolBerita = sectionBerita.getByRole("link", {
    name: /Baca Selengkapnya/,
  }).first();

  await expect(tombolBerita).toBeVisible();

  const linkTujuan = await tombolBerita.getAttribute("href");

  expect(linkTujuan).toBeTruthy();

  await expect(tombolBerita).toHaveAttribute("target", "_blank");

  // Memastikan tautan membuka tab baru
  const halamanBaruPromise = context.waitForEvent("page");

  await tombolBerita.click();

  const halamanBaru = await halamanBaruPromise;

  await expect(halamanBaru).toHaveURL(linkTujuan!);

  await page.screenshot({
    path: testInfo.outputPath("P-05-A-berita.png"),
    fullPage: true,
  });

  await halamanBaru.close();
});

// P-06-A: Membuka dan membaca FAQ
test("P-06-A Membuka dan membaca FAQ", async ({
  page,
}, testInfo) => {
  await page.goto("/");

  const sectionFAQ = page.locator("#faq");

  await expect(
    sectionFAQ.getByRole("heading", {
      name: "Pertanyaan Sering Diajukan",
    })
  ).toBeVisible();

  // Memastikan terdapat tiga pertanyaan FAQ
  const daftarFAQ = sectionFAQ.locator("details");

  await expect(daftarFAQ).toHaveCount(3);

  // Membuka dan memeriksa setiap pertanyaan
  for (let i = 0; i < 3; i++) {
    const faq = daftarFAQ.nth(i);

    const pertanyaan = faq.locator("summary");
    const jawaban = faq.locator("p");

    await expect(pertanyaan).toBeVisible();

    await pertanyaan.click();

    await expect(faq).toHaveAttribute("open", "");

    await expect(jawaban).toBeVisible();

    const isiJawaban = await jawaban.textContent();

    expect(isiJawaban?.trim().length).toBeGreaterThan(0);
  }

  await page.screenshot({
    path: testInfo.outputPath("P-06-A-faq.png"),
    fullPage: true,
  });
});
