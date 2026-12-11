# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: landing.spec.ts >> Landing Page - otomatis >> TC-LND-011-A | tautan berita mengarah ke URL tujuan
- Location: tests\landing.spec.ts:152:3

# Error details

```
Error: expect(received).toMatch(expected)

Expected pattern: /^https?:\/\//
Received string:  "#"
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - banner [ref=e3]:
      - generic [ref=e4]:
        - link "Logo RPL UPI Rekayasa Perangkat Lunak" [ref=e5] [cursor=pointer]:
          - /url: ""
          - img "Logo RPL UPI" [ref=e6]
          - generic [ref=e7]: Rekayasa Perangkat Lunak
        - search [ref=e9]:
          - generic [ref=e13]: Cari mahasiswa berdasarkan nama
          - searchbox "Cari mahasiswa berdasarkan nama" [ref=e14]
        - link "Masuk / Login" [ref=e15] [cursor=pointer]:
          - /url: login
    - main [ref=e16]:
      - generic [ref=e18]:
        - heading "Koleksi Portofolio, Rekam Prestasi & Karya Mahasiswa S1 Rekayasa Perangkat Lunak" [level=1] [ref=e19]
        - paragraph [ref=e20]: Satu wadah untuk mengarsipkan proyek rekayasa, keaktifan organisasi, dan pencapaian akademik menjelang evaluasi kurikulum dan sidang yudisium.
        - generic [ref=e21]:
          - link "Mulai Catat Prestasi" [ref=e22] [cursor=pointer]:
            - /url: manage
          - link "Lihat Top 10 Mahasiswa" [ref=e23] [cursor=pointer]:
            - /url: "#top-10"
        - paragraph [ref=e24]: Pelaporan resmi tetap dilakukan melalui SIAK UPI.
      - generic [ref=e25]:
        - heading "Top 10 Mahasiswa Berprestasi" [level=2] [ref=e26]
        - paragraph [ref=e27]: Pemeringkatan akumulasi poin prestasi kompetisi, rekognisi akademik, dan keaktifan berkarya mahasiswa S1 RPL UPI.
        - generic [ref=e28]:
          - 'link "Peringkat #1 326 Poin Budi Santoso S1 Rekayasa Perangkat Lunak • Angkatan 2024 10 Portofolio Tercatat Detail →" [ref=e29] [cursor=pointer]':
            - /url: mahasiswa/10000000-0000-4000-8000-000000000001
            - generic [ref=e30]:
              - generic [ref=e31]: "Peringkat #1"
              - generic [ref=e32]: 326 Poin
            - heading "Budi Santoso" [level=3] [ref=e33]
            - paragraph [ref=e34]: S1 Rekayasa Perangkat Lunak • Angkatan 2024
            - generic [ref=e35]:
              - generic [ref=e36]: 10 Portofolio Tercatat
              - generic [ref=e37]: Detail →
          - 'link "Peringkat #2 100 Poin Siti Aminah S1 Rekayasa Perangkat Lunak • Angkatan 2024 5 Portofolio Tercatat Detail →" [ref=e38] [cursor=pointer]':
            - /url: mahasiswa/10000000-0000-4000-8000-000000000002
            - generic [ref=e39]:
              - generic [ref=e40]: "Peringkat #2"
              - generic [ref=e41]: 100 Poin
            - heading "Siti Aminah" [level=3] [ref=e42]
            - paragraph [ref=e43]: S1 Rekayasa Perangkat Lunak • Angkatan 2024
            - generic [ref=e44]:
              - generic [ref=e45]: 5 Portofolio Tercatat
              - generic [ref=e46]: Detail →
          - 'link "Peringkat #3 68 Poin Dewi Lestari S1 Rekayasa Perangkat Lunak • Angkatan 2024 2 Portofolio Tercatat Detail →" [ref=e47] [cursor=pointer]':
            - /url: mahasiswa/10000000-0000-4000-8000-000000000004
            - generic [ref=e48]:
              - generic [ref=e49]: "Peringkat #3"
              - generic [ref=e50]: 68 Poin
            - heading "Dewi Lestari" [level=3] [ref=e51]
            - paragraph [ref=e52]: S1 Rekayasa Perangkat Lunak • Angkatan 2024
            - generic [ref=e53]:
              - generic [ref=e54]: 2 Portofolio Tercatat
              - generic [ref=e55]: Detail →
        - generic [ref=e56]:
          - generic [ref=e57]:
            - generic [ref=e58]: Daftar peringkat 4 sampai 10
            - generic [ref=e59]: Total poin
          - list [ref=e60]:
            - listitem [ref=e61]:
              - link "#4 Andi Wijaya Angkatan 2024 • 1 portofolio 34 Poin" [ref=e62] [cursor=pointer]:
                - /url: mahasiswa/10000000-0000-4000-8000-000000000003
                - generic [ref=e63]: "#4"
                - generic [ref=e64]:
                  - generic [ref=e65]: Andi Wijaya
                  - generic [ref=e66]: Angkatan 2024 • 1 portofolio
                - generic [ref=e67]: 34 Poin
            - listitem [ref=e68]:
              - link "#5 Rizky Pratama Angkatan 2024 • 1 portofolio 34 Poin" [ref=e69] [cursor=pointer]:
                - /url: mahasiswa/10000000-0000-4000-8000-000000000005
                - generic [ref=e70]: "#5"
                - generic [ref=e71]:
                  - generic [ref=e72]: Rizky Pratama
                  - generic [ref=e73]: Angkatan 2024 • 1 portofolio
                - generic [ref=e74]: 34 Poin
            - listitem [ref=e75]:
              - link "#6 Nadia Kusuma Angkatan 2024 • 1 portofolio 0 Poin" [ref=e76] [cursor=pointer]:
                - /url: mahasiswa/10000000-0000-4000-8000-000000000008
                - generic [ref=e77]: "#6"
                - generic [ref=e78]:
                  - generic [ref=e79]: Nadia Kusuma
                  - generic [ref=e80]: Angkatan 2024 • 1 portofolio
                - generic [ref=e81]: 0 Poin
            - listitem [ref=e82]:
              - link "#7 Putri Maharani Angkatan 2024 • 0 portofolio 0 Poin" [ref=e83] [cursor=pointer]:
                - /url: mahasiswa/10000000-0000-4000-8000-000000000006
                - generic [ref=e84]: "#7"
                - generic [ref=e85]:
                  - generic [ref=e86]: Putri Maharani
                  - generic [ref=e87]: Angkatan 2024 • 0 portofolio
                - generic [ref=e88]: 0 Poin
            - listitem [ref=e89]:
              - link "#8 Fajar Nugroho Angkatan 2024 • 0 portofolio 0 Poin" [ref=e90] [cursor=pointer]:
                - /url: mahasiswa/10000000-0000-4000-8000-000000000007
                - generic [ref=e91]: "#8"
                - generic [ref=e92]:
                  - generic [ref=e93]: Fajar Nugroho
                  - generic [ref=e94]: Angkatan 2024 • 0 portofolio
                - generic [ref=e95]: 0 Poin
            - listitem [ref=e96]:
              - link "#9 Dimas Saputra Angkatan 2024 • 0 portofolio 0 Poin" [ref=e97] [cursor=pointer]:
                - /url: mahasiswa/10000000-0000-4000-8000-000000000009
                - generic [ref=e98]: "#9"
                - generic [ref=e99]:
                  - generic [ref=e100]: Dimas Saputra
                  - generic [ref=e101]: Angkatan 2024 • 0 portofolio
                - generic [ref=e102]: 0 Poin
            - listitem [ref=e103]:
              - link "#10 Aulia Rahmawati Angkatan 2024 • 0 portofolio 0 Poin" [ref=e104] [cursor=pointer]:
                - /url: mahasiswa/10000000-0000-4000-8000-000000000010
                - generic [ref=e105]: "#10"
                - generic [ref=e106]:
                  - generic [ref=e107]: Aulia Rahmawati
                  - generic [ref=e108]: Angkatan 2024 • 0 portofolio
                - generic [ref=e109]: 0 Poin
      - generic [ref=e110]:
        - heading "Berita RPL" [level=2] [ref=e111]
        - paragraph [ref=e112]: Ikuti kabar terbaru mengenai pencapaian dan kegiatan mahasiswa Rekayasa Perangkat Lunak UPI.
        - generic [ref=e114]:
          - button "Sebelumnya" [ref=e115]
          - region "Berita RPL" [ref=e118]:
            - article [ref=e119]:
              - generic [ref=e120]:
                - heading "Mahasiswa UPI Cibiru Laksanakan PKP 2 PKM Menuju Penguatan Kapasitas Inovasi (SDGs 4 & 9)" [level=3] [ref=e121]
                - paragraph [ref=e122]: Perjalanan menuju prestasi tidak lepas dari semangat, disiplin, dan proses pembelajaran yang berkelanjutan. Mahasiswa Universitas Pendidikan Indonesia Kampus Cibiru saat ini tengah melaksanakan Program Kreativitas Mahasiswa (PKM) tahap PKP 2, sebagai bagian dari upaya pengembangan kompetensi, inovasi, dan kolaborasi di bidang penelitian serta pengabdian.
                - link "Baca Selengkapnya →" [ref=e123] [cursor=pointer]:
                  - /url: "#"
            - article [ref=e124]:
              - generic [ref=e125]:
                - heading "Tim LIMITLESS Raih Juara 3 Business Plan Competition INCREMENTAL UNPAR 2025 (SDGs 9)" [level=3] [ref=e126]
                - paragraph [ref=e127]: Prestasi membanggakan juga diraih oleh Tim LIMITLESS dari Program Studi Rekayasa Perangkat Lunak UPI Kampus Cibiru. Tim ini berhasil meraih Juara 3 dalam kompetisi Business Plan Competition INCREMENTAL UNPAR 2025, sebuah ajang yang berfokus pada inovasi strategi bisnis berbasis riset dan pengembangan solusi digital.
                - link "Baca Selengkapnya →" [ref=e128] [cursor=pointer]:
                  - /url: "#"
            - article [ref=e129]:
              - generic [ref=e130]:
                - heading "Tim NOVARION Prodi RPL Raih Juara 3 pada The 13 Ambassador of BE 2025 (SDGs 8 & 9)" [level=3] [ref=e131]
                - paragraph [ref=e132]: Program Studi Rekayasa Perangkat Lunak (RPL) UPI Kampus Cibiru kembali menorehkan prestasi nasional. Tim NOVARION berhasil meraih Juara 3 kategori Best Creative and Innovative Business Model in SDGs pada ajang The 13 Ambassador of Business and Economics (BE) 2025.
                - link "Baca Selengkapnya →" [ref=e133] [cursor=pointer]:
                  - /url: "#"
            - article [ref=e134]:
              - generic [ref=e135]:
                - heading "Mahasiswa RPL UPI Cibiru Raih Penghargaan Internasional di ASEAN Youth Conference Malaysia (SDGs 4 & 17)" [level=3] [ref=e136]
                - paragraph [ref=e137]: "Program Studi Rekayasa Perangkat Lunak (RPL) UPI Kampus Cibiru kembali mencatatkan prestasi membanggakan di tingkat internasional. Fatra Al Khawarizmi, mahasiswa RPL, berhasil terpilih sebagai: Fully Funded Delegate ASEAN Youth Conference Malaysia, dan The Most Outstanding Scholar ASEAN Youth Organization Academy."
                - link "Baca Selengkapnya →" [ref=e138] [cursor=pointer]:
                  - /url: "#"
            - article [ref=e139]:
              - generic [ref=e140]:
                - heading "Tim RPL VenomX UPI Cibiru Raih Juara Favorit UI/UX Design pada Portal7 International Competition (SDGs 4 & 9)" [level=3] [ref=e141]
                - paragraph [ref=e142]: Program Studi Rekayasa Perangkat Lunak (RPL) UPI Kampus Cibiru kembali mencatatkan prestasi membanggakan di tingkat internasional. Tim RPL VenomX sukses meraih Juara Favorit kategori UI/UX Design dalam Portal7 International Competition, sebuah ajang yang menghadirkan karya dan inovasi digital dari berbagai negara.
                - link "Baca Selengkapnya →" [ref=e143] [cursor=pointer]:
                  - /url: "#"
          - button "Berikutnya" [ref=e144]
      - generic [ref=e147]:
        - heading "Info Lomba" [level=2] [ref=e148]
        - paragraph [ref=e149]: Temukan berbagai informasi kompetisi dan perlombaan untuk mahasiswa Rekayasa Perangkat Lunak.
        - generic [ref=e151]:
          - button "Sebelumnya" [ref=e152]
          - region "Info Lomba" [ref=e155]:
            - article [ref=e156]:
              - img "Poster DATA SLAYER 4.0 - Data for Bridging Indonesia’s Education Gap" [ref=e157]
              - generic [ref=e158]:
                - heading "DATA SLAYER 4.0 - Data for Bridging Indonesia’s Education Gap" [level=3] [ref=e159]
                - paragraph [ref=e160]:
                  - text: "Tenggat:"
                  - strong [ref=e161]: 25 Des 2026
                - link "Lihat Lomba →" [ref=e162] [cursor=pointer]:
                  - /url: https://ieeextreme.org/
            - article [ref=e163]:
              - img "Poster Web Design Competition Techno Versary Vol. II!" [ref=e164]
              - generic [ref=e165]:
                - heading "Web Design Competition Techno Versary Vol. II!" [level=3] [ref=e166]
                - paragraph [ref=e167]:
                  - text: "Tenggat:"
                  - strong [ref=e168]: 10 Jan 2027
                - link "Lihat Lomba →" [ref=e169] [cursor=pointer]:
                  - /url: https://smartitcomp.id/daftar
            - article [ref=e170]:
              - 'img "Poster IT COMPETITION INVOFEST 2026 - Smart Ecosystem: Digital Solutions for a Sustainable Future" [ref=e171]'
              - generic [ref=e172]:
                - 'heading "IT COMPETITION INVOFEST 2026 - Smart Ecosystem: Digital Solutions for a Sustainable Future" [level=3] [ref=e173]'
                - paragraph [ref=e174]:
                  - text: "Tenggat:"
                  - strong [ref=e175]: 25 Jan 2027
                - link "Lihat Lomba →" [ref=e176] [cursor=pointer]:
                  - /url: https://gemastik.kemdikbud.go.id/
            - article [ref=e177]:
              - img "Poster MILAD IT FEST-19 - UI/UX & HACKATHON" [ref=e178]
              - generic [ref=e179]:
                - heading "MILAD IT FEST-19 - UI/UX & HACKATHON" [level=3] [ref=e180]
                - paragraph [ref=e181]:
                  - text: "Tenggat:"
                  - strong [ref=e182]: 9 Feb 2027
                - link "Lihat Lomba →" [ref=e183] [cursor=pointer]:
                  - /url: https://himarpl.upi.edu/
          - button "Berikutnya" [ref=e184]
      - generic [ref=e188]:
        - generic [ref=e189]:
          - paragraph [ref=e190]: Bantuan & Regulasi
          - heading "Pertanyaan Sering Diajukan" [level=2] [ref=e191]
          - paragraph [ref=e192]: Pedoman umum teknis pengelolaan data portofolio dan perolehan poin.
        - generic [ref=e193]:
          - group [ref=e194]:
            - generic "Apakah seluruh data karya dapat diakses secara publik?" [ref=e195] [cursor=pointer]
          - group [ref=e198]:
            - generic "Kapan batas waktu pengunggahan dan revisi berkas?" [ref=e199] [cursor=pointer]
          - group [ref=e202]:
            - generic "Apa perbedaan fungsi pengunggahan portofolio mahasiswa?" [ref=e203] [cursor=pointer]
      - generic [ref=e207]:
        - generic [ref=e208]:
          - heading "Siap merapikan rekam jejak akademik & karya perangkat lunak Anda?" [level=2] [ref=e209]
          - paragraph [ref=e210]: Mulai kelola berkas portofolio Anda hari ini agar siap saat pelaporan SKPI dan sidang akhir.
        - link "Mulai Sekarang" [ref=e211] [cursor=pointer]:
          - /url: manage
    - contentinfo [ref=e212]:
      - generic [ref=e213]:
        - generic [ref=e214]:
          - generic [ref=e215]:
            - heading "Rekayasa Perangkat Lunak" [level=2] [ref=e221]
            - paragraph [ref=e222]: Wadah kolaborasi akademik, repositori proyek rekayasa perangkat lunak terintegrasi, dan direktori portofolio mahasiswa Rekayasa Perangkat Lunak.
          - generic [ref=e223]:
            - heading "Departemen" [level=3] [ref=e224]
            - generic [ref=e225]:
              - paragraph [ref=e226]: Universitas Pendidikan Indonesia
              - paragraph [ref=e227]: Kampus UPI di Cibiru
              - paragraph [ref=e228]: Jl. Pendidikan No. 15, Cibiru Wetan, Kec. Cileunyi, Kabupaten Bandung, Jawa Barat 40625
              - link "rpl@upi.edu" [ref=e229] [cursor=pointer]:
                - /url: mailto:rpl@upi.edu
        - paragraph [ref=e231]: © 2026 Dikelola oleh RPL
  - alert [ref=e232]
```

# Test source

```ts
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
  103 |     await expect(section).toBeVisible();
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
> 161 |     expect(href).toMatch(/^https?:\/\//);
      |                  ^ Error: expect(received).toMatch(expected)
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