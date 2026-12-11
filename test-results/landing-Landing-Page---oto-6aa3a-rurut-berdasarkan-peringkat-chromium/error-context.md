# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: landing.spec.ts >> Landing Page - otomatis >> TC-LND-007-A | daftar Top 10 terurut berdasarkan peringkat
- Location: tests\landing.spec.ts:100:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('#top-10')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('#top-10') with timeout 5000ms
  - waiting for locator('#top-10')

```

```yaml
- alert
- paragraph: Error 500
- heading "Terjadi Kesalahan" [level=1]
- paragraph: "Invalid `__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$prisma$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__[\"prisma\"].contest.findMany()` invocation in D:\\SEMESTER 5\\KVV\\SI_RPL\\Arcova-Manajemen-Prestasi-RPL\\.next\\dev\\server\\chunks\\ssr\\[root-of-the-server]__0322mvxx_koof._.js:2455:137 2452 } 2453 } 2454 }), → 2455 __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$prisma$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__[\"prisma\"].contest.findMany( Database error. Code: `45028`. Message: `pool failed to retrieve a connection from pool (pool connections: active=0 idle=0 limit=10)`"
- button "Coba Lagi"
- link "Kembali ke Beranda":
  - /url: /
- button "Halaman Sebelumnya"
```

# Test source

```ts
  3   | const searchFixture = [
  4   |   {
  5   |     profileId: "playwright-profile-001",
  6   |     nim: "2300001",
  7   |     fullName: "Najwa Playwright",
  8   |     angkatan: "2023",
  9   |   },
  10  | ];
  11  | 
  12  | async function mockStudentSearch(page: import("@playwright/test").Page) {
  13  |   await page.route("**/api/mahasiswa/search?**", async (route) => {
  14  |     const url = new URL(route.request().url());
  15  |     const q = (url.searchParams.get("q") ?? "").toLowerCase();
  16  |     const data = searchFixture.filter(
  17  |       (student) =>
  18  |         student.fullName.toLowerCase().includes(q) ||
  19  |         student.nim.toLowerCase().includes(q),
  20  |     );
  21  |     await route.fulfill({
  22  |       status: 200,
  23  |       contentType: "application/json",
  24  |       body: JSON.stringify({ success: true, data }),
  25  |     });
  26  |   });
  27  | }
  28  | 
  29  | test.describe("Landing Page - otomatis", () => {
  30  |   test("TC-LND-001-A | landing page dapat ditampilkan", async ({ page }) => {
  31  |     await page.goto("/");
  32  |     await expect(
  33  |       page.getByRole("heading", {
  34  |         name: /Koleksi Portofolio, Rekam Prestasi & Karya Mahasiswa/i,
  35  |       }),
  36  |     ).toBeVisible();
  37  |     await expect(
  38  |       page.getByRole("heading", { name: /Top 10 Mahasiswa Berprestasi/i }),
  39  |     ).toBeVisible();
  40  |     await expect(page.locator("#faq")).toBeVisible();
  41  |   });
  42  | 
  43  |   test("TC-LND-002-A | pencarian nama dan NIM mahasiswa terdaftar", async ({ page }) => {
  44  |     await mockStudentSearch(page);
  45  |     await page.goto("/");
  46  |     const search = page.getByRole("searchbox", { name: /Cari mahasiswa/i });
  47  | 
  48  |     await search.fill("Najwa");
  49  |     await expect(page.getByText("Najwa Playwright")).toBeVisible();
  50  |     await expect(page.getByText(/NIM 2300001/)).toBeVisible();
  51  |     await page.getByRole("link", { name: /Najwa Playwright/ }).click();
  52  |     await expect(page).toHaveURL(/\/mahasiswa\/playwright-profile-001$/);
  53  | 
  54  |     await page.goto("/");
  55  |     await search.fill("2300001");
  56  |     await expect(page.getByText("Najwa Playwright")).toBeVisible();
  57  |   });
  58  | 
  59  |   test("TC-LND-003-A | pencarian mahasiswa yang tidak terdaftar", async ({ page }) => {
  60  |     await mockStudentSearch(page);
  61  |     await page.goto("/");
  62  |     await page.getByRole("searchbox", { name: /Cari mahasiswa/i }).fill("TidakAdaNama");
  63  |     await expect(
  64  |       page.getByText(/tidak ditemukan/i),
  65  |     ).toBeVisible();
  66  |   });
  67  | 
  68  |   test("TC-LND-004-A | pencarian dengan input kosong tidak menampilkan hasil", async ({ page }) => {
  69  |     await mockStudentSearch(page);
  70  |     await page.goto("/");
  71  |     const search = page.getByRole("searchbox", { name: /Cari mahasiswa/i });
  72  |     await search.fill("");
  73  |     await expect(page.getByText("Najwa Playwright")).toHaveCount(0);
  74  |     await expect(page.locator('[role="search"]')).toBeVisible();
  75  |   });
  76  | 
  77  |   test("TC-LND-005-A | karakter khusus tidak menyebabkan aplikasi error", async ({ page }) => {
  78  |     await mockStudentSearch(page);
  79  |     const pageErrors: string[] = [];
  80  |     page.on("pageerror", (error) => pageErrors.push(error.message));
  81  |     await page.goto("/");
  82  |     await page.getByRole("searchbox", { name: /Cari mahasiswa/i }).fill("!@#$%");
  83  |     await expect(page.getByText(/tidak ditemukan/i)).toBeVisible();
  84  |     expect(pageErrors).toEqual([]);
  85  |   });
  86  | 
  87  |   test("TC-LND-006-A | batas input pencarian 0, 1, dan minimum 3 karakter", async ({ page }) => {
  88  |     await mockStudentSearch(page);
  89  |     await page.goto("/");
  90  |     const search = page.getByRole("searchbox", { name: /Cari mahasiswa/i });
  91  | 
  92  |     await search.fill("");
  93  |     await expect(page.locator(".absolute.z-50")).toHaveCount(0);
  94  |     await search.fill("N");
  95  |     await expect(page.locator(".absolute.z-50")).toHaveCount(0);
  96  |     await search.fill("Naj");
  97  |     await expect(page.getByText("Najwa Playwright")).toBeVisible();
  98  |   });
  99  | 
  100 |   test("TC-LND-007-A | daftar Top 10 terurut berdasarkan peringkat", async ({ page }) => {
  101 |     await page.goto("/");
  102 |     const section = page.locator("#top-10");
> 103 |     await expect(section).toBeVisible();
      |                           ^ Error: expect(locator).toBeVisible() failed
  104 |     const studentCards = section.locator("a[href^='/mahasiswa/']");
  105 |     const count = await studentCards.count();
  106 |     expect(count).toBeLessThanOrEqual(10);
  107 |     const numbers: number[] = [];
  108 |     for (let i = 0; i < count; i++) {
  109 |       const text = await studentCards.nth(i).innerText();
  110 |       const match = text.match(/#(\d+)/);
  111 |       if (match) numbers.push(Number(match[1]));
  112 |     }
  113 |     expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
  114 |   });
  115 | 
  116 |   test("TC-LND-008-A | mahasiswa dengan poin sama tidak membuat daftar error", async ({ page }) => {
  117 |     await page.goto("/");
  118 |     const section = page.locator("#top-10");
  119 |     await expect(section).toBeVisible();
  120 |     await expect(section.getByRole("heading", { name: /Top 10 Mahasiswa Berprestasi/i })).toBeVisible();
  121 |     const pointLabels = await section.locator("span").filter({ hasText: /^\d+ Poin$/ }).allTextContents();
  122 |     expect(pointLabels.length).toBeLessThanOrEqual(10);
  123 |     // Verifikasi kesetaraan poin antar mahasiswa perlu dataset yang memang memiliki nilai poin sama.
  124 |   });
  125 | 
  126 |   test("TC-LND-009-A | jumlah item Top 10 tidak melebihi 10", async ({ page }) => {
  127 |     await page.goto("/");
  128 |     const section = page.locator("#top-10");
  129 |     await expect(section).toBeVisible();
  130 |     const students = section.locator("a[href^='/mahasiswa/']");
  131 |     expect(await students.count()).toBeLessThanOrEqual(10);
  132 |     // Nilai 9, 10, dan 11 data perlu disiapkan pada database testing sebelum eksekusi BVA penuh.
  133 |   });
  134 | 
  135 |   test("TC-LND-010-A | tautan info lomba mengarah ke URL tujuan", async ({ page, context }) => {
  136 |     await page.goto("/");
  137 |     const links = page.locator("#lomba a[target='_blank']");
  138 |     const count = await links.count();
  139 |     if (count === 0) {
  140 |       test.skip(true, "Tidak ada data lomba tayang pada database saat test dijalankan.");
  141 |     }
  142 |     const href = await links.first().getAttribute("href");
  143 |     expect(href).toBeTruthy();
  144 |     expect(href).toMatch(/^https?:\/\//);
  145 |     const [popup] = await Promise.all([
  146 |       context.waitForEvent("page"),
  147 |       links.first().click(),
  148 |     ]);
  149 |     await expect(popup).toHaveURL(href!);
  150 |   });
  151 | 
  152 |   test("TC-LND-011-A | tautan berita mengarah ke URL tujuan", async ({ page, context }) => {
  153 |     await page.goto("/");
  154 |     const links = page.locator("#berita a[target='_blank']");
  155 |     const count = await links.count();
  156 |     if (count === 0) {
  157 |       test.skip(true, "Tidak ada data berita pada landing page saat test dijalankan.");
  158 |     }
  159 |     const href = await links.first().getAttribute("href");
  160 |     expect(href).toBeTruthy();
  161 |     expect(href).toMatch(/^https?:\/\//);
  162 |     const [popup] = await Promise.all([
  163 |       context.waitForEvent("page"),
  164 |       links.first().click(),
  165 |     ]);
  166 |     await expect(popup).toHaveURL(href!);
  167 |   });
  168 | 
  169 |   test("TC-LND-012-A | FAQ dapat dibuka dan ditutup", async ({ page }) => {
  170 |     await page.goto("/");
  171 |     const faq = page.locator("#faq details").first();
  172 |     await expect(faq).toBeVisible();
  173 |     const summary = faq.locator("summary");
  174 |     await summary.click();
  175 |     await expect(faq).toHaveAttribute("open", "");
  176 |     await summary.click();
  177 |     await expect(faq).not.toHaveAttribute("open", "");
  178 |   });
  179 | });
  180 | 
```