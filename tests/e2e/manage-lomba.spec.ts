
import { test, expect, type Page } from "@playwright/test";

const testTitle = "E2E Testing Manage Lomba";

const posterPng = {
  name: "poster-test.png",
  mimeType: "image/png",
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lXcAAAAASUVORK5CYII=",
    "base64",
  ),
};

type Contest = {
  id: string;
  title: string;
  deadline: string;
  link: string;
  thumbnail: string;
  isDisplayed: boolean;
};

function dateOffset(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function makeContest(
  id: string,
  title: string,
  deadline: string,
  isDisplayed: boolean,
): Contest {
  return {
    id,
    title,
    deadline,
    link: "https://example.com",
    thumbnail: "",
    isDisplayed,
  };
}

async function mockContestList(page: Page, data: Contest[]) {
  await page.route("**/api/contest", async (route) => {
    if (route.request().method() === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          message: "Data berhasil diambil",
          data,
        }),
      });
    } else {
      await route.continue();
    }
  });
}

async function openManageLomba(page: Page) {
  await page.goto("/admin/manage/lomba");

  await expect(
    page.getByRole("heading", {
      name: "Manajemen Berita & Info Lomba",
    }),
  ).toBeVisible();
}

test.describe("Pengujian Admin Manage Lomba", () => {
  // TC-LMB-001-A
  test("TC-LMB-001-A - Tampilan halaman Manage Lomba", async ({ page }) => {
    await mockContestList(page, [
      makeContest("001", testTitle, dateOffset(10), true),
    ]);

    await openManageLomba(page);

    await expect(
      page.getByRole("button", { name: /Tambah Info Lomba/i }),
    ).toBeVisible();

    for (const filter of [
      "Semua",
      "Tayang di User",
      "Draft",
      "Segera Ditutup",
      "Tenggat Berakhir",
    ]) {
      await expect(
        page.getByRole("button", { name: new RegExp(filter, "i") }),
      ).toBeVisible();
    }

    const card = page.locator("article").filter({
      hasText: testTitle,
    });

    await expect(card).toBeVisible();
    await expect(card.getByText("Tayang")).toBeVisible();
    await expect(card.getByRole("button", { name: "Edit" })).toBeVisible();
    await expect(
      card.getByRole("button", { name: "Hapus lomba" }),
    ).toBeVisible();
    await expect(
      card.getByRole("button", { name: "Ubah status tayang" }),
    ).toBeVisible();
  });

  // TC-LMB-002-A
  test("TC-LMB-002-A - Filter Semua menampilkan seluruh lomba", async ({
    page,
  }) => {
    const data = [
      makeContest("001", "Lomba Tayang A", dateOffset(10), true),
      makeContest("002", "Lomba Draft B", dateOffset(15), false),
      makeContest("003", "Lomba Tayang C", dateOffset(20), true),
    ];

    await mockContestList(page, data);
    await openManageLomba(page);

    await page.getByRole("button", { name: /Semua/i }).click();

    await expect(page.getByRole("button", { name: "Semua (3)" })).toBeVisible();
    await expect(page.locator("article")).toHaveCount(3);

    for (const item of data) {
      await expect(
        page.locator("article").filter({ hasText: item.title }),
      ).toBeVisible();
    }
  });

  // TC-LMB-003-A
  test("TC-LMB-003-A - Filter Tayang di User", async ({ page }) => {
    await mockContestList(page, [
      makeContest("001", "Lomba Tayang A", dateOffset(10), true),
      makeContest("002", "Lomba Draft B", dateOffset(15), false),
      makeContest("003", "Lomba Tayang C", dateOffset(20), true),
    ]);

    await openManageLomba(page);

    await page
      .getByRole("button", {
        name: "Tayang di User",
      })
      .click();

    await expect(
      page.locator("article").filter({ hasText: "Lomba Tayang A" }),
    ).toBeVisible();

    await expect(
      page.locator("article").filter({ hasText: "Lomba Tayang C" }),
    ).toBeVisible();

    await expect(
      page.locator("article").filter({ hasText: "Lomba Draft B" }),
    ).toHaveCount(0);

    await expect(page.locator("article")).toHaveCount(2);
  });

  // TC-LMB-004-A
  test("TC-LMB-004-A - Filter Draft", async ({ page }) => {
    await mockContestList(page, [
      makeContest("001", "Lomba Tayang A", dateOffset(10), true),
      makeContest("002", "Lomba Draft B", dateOffset(15), false),
      makeContest("003", "Lomba Draft C", dateOffset(20), false),
    ]);

    await openManageLomba(page);

    await page.getByRole("button", { name: /Draft/i }).click();

    await expect(page.getByRole("button", { name: "Draft (2)" })).toBeVisible();

    await expect(
      page.locator("article").filter({ hasText: "Lomba Draft B" }),
    ).toBeVisible();

    await expect(
      page.locator("article").filter({ hasText: "Lomba Draft C" }),
    ).toBeVisible();

    await expect(
      page.locator("article").filter({ hasText: "Lomba Tayang A" }),
    ).toHaveCount(0);

    await expect(page.locator("article")).toHaveCount(2);
  });

  // TC-LMB-005-A
  test("TC-LMB-005-A - Filter Segera Ditutup", async ({ page }) => {
    await mockContestList(page, [
      makeContest("001", "Lomba Segera A", dateOffset(3), true),
      makeContest("002", "Lomba Jauh B", dateOffset(10), true),
      makeContest("003", "Lomba Draft C", dateOffset(3), false),
      makeContest("004", "Lomba Lewat D", dateOffset(-2), true),
    ]);

    await openManageLomba(page);

    await page
      .getByRole("button", {
        name: "Segera Ditutup",
      })
      .click();

    await expect(
      page.locator("article").filter({ hasText: "Lomba Segera A" }),
    ).toBeVisible();

    await expect(
      page.locator("article").filter({ hasText: "Lomba Jauh B" }),
    ).toHaveCount(0);

    await expect(
      page.locator("article").filter({ hasText: "Lomba Draft C" }),
    ).toHaveCount(0);

    await expect(
      page.locator("article").filter({ hasText: "Lomba Lewat D" }),
    ).toHaveCount(0);

    await expect(page.locator("article")).toHaveCount(1);
  });

  // TC-LMB-006-A
  test("TC-LMB-006-A - Filter Tenggat Berakhir", async ({ page }) => {
    await mockContestList(page, [
      makeContest("001", "Lomba Sudah Lewat A", dateOffset(-3), true),
      makeContest("002", "Lomba Sudah Lewat B", dateOffset(-1), false),
      makeContest("003", "Lomba Hari Ini C", dateOffset(0), true),
      makeContest("004", "Lomba Mendatang D", dateOffset(5), true),
    ]);

    await openManageLomba(page);

    await page
      .getByRole("button", {
        name: "Tenggat Berakhir",
      })
      .click();

    await expect(
      page.locator("article").filter({ hasText: "Lomba Sudah Lewat A" }),
    ).toBeVisible();

    await expect(
      page.locator("article").filter({ hasText: "Lomba Sudah Lewat B" }),
    ).toBeVisible();

    await expect(
      page.locator("article").filter({ hasText: "Lomba Hari Ini C" }),
    ).toHaveCount(0);

    await expect(
      page.locator("article").filter({ hasText: "Lomba Mendatang D" }),
    ).toHaveCount(0);

    await expect(page.locator("article")).toHaveCount(2);
  });

  // TC-LMB-007-A
  test("TC-LMB-007-A - Modal tambah dapat dibuka dan ditutup", async ({
    page,
  }) => {
    await mockContestList(page, []);
    await openManageLomba(page);

    await page
      .getByRole("button", {
        name: /Tambah Info Lomba/i,
      })
      .click();

    await expect(
      page.getByRole("heading", {
        name: "Tambah Info Lomba Baru",
      }),
    ).toBeVisible();

    await expect(page.getByText("1. Gambar Poster Lomba")).toBeVisible();
    await expect(page.getByText("2. Judul Lomba")).toBeVisible();
    await expect(page.getByText("3. Tenggat Lomba")).toBeVisible();
    await expect(page.getByText(/4. Link Tujuan/)).toBeVisible();

    await page.getByRole("button", { name: "Batal" }).click();

    await expect(
      page.getByRole("heading", {
        name: "Tambah Info Lomba Baru",
      }),
    ).toBeHidden();

    await page
      .getByRole("button", {
        name: /Tambah Info Lomba/i,
      })
      .click();

    await page
      .getByRole("button", {
        name: "Tutup modal",
      })
      .click();

    await expect(
      page.getByRole("heading", {
        name: "Tambah Info Lomba Baru",
      }),
    ).toBeHidden();
  });

  // TC-LMB-008-A
  test("TC-LMB-008-A - Tambah lomba dengan data valid", async ({ page }) => {
    const newContest = makeContest(
      "TEST-008",
      testTitle,
      "2099-12-31",
      true,
    );

    const contests: Contest[] = [];

    await page.route("**/api/contest", async (route) => {
      const method = route.request().method();

      if (method === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            message: "Data berhasil diambil",
            data: contests,
          }),
        });
      } else if (method === "POST") {
        contests.push(newContest);

        await route.fulfill({
          status: 201,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            message: "Berhasil ditambahkan",
            data: newContest,
          }),
        });
      } else {
        await route.continue();
      }
    });

    await openManageLomba(page);

    await page
      .getByRole("button", {
        name: /Tambah Info Lomba/i,
      })
      .click();

    await page.getByPlaceholder(/Contoh: IEEEtreme/i).fill(testTitle);
    await page.locator('input[type="date"]').fill("2099-12-31");

    await page
      .getByPlaceholder(/https:\/\/contoh.com/i)
      .fill("https://example.com/pendaftaran");

    await page.locator('input[type="file"]').setInputFiles(posterPng);

    await page
      .getByRole("button", {
        name: "Simpan & Publikasikan",
      })
      .click();

    const card = page.locator("article").filter({
      hasText: testTitle,
    });

    await expect(card).toBeVisible();
    await expect(card.getByText("Tayang")).toBeVisible();
  });

  // TC-LMB-009-A
  test("TC-LMB-009-A - Validasi judul kosong", async ({ page }) => {
    await mockContestList(page, []);
    await openManageLomba(page);

    await page
      .getByRole("button", {
        name: /Tambah Info Lomba/i,
      })
      .click();

    await page
      .getByRole("button", {
        name: "Simpan & Publikasikan",
      })
      .click();

    await expect(page.getByText("Judul lomba wajib diisi.")).toBeVisible();

    await expect(
      page.getByRole("heading", {
        name: "Tambah Info Lomba Baru",
      }),
    ).toBeVisible();
  });

  // TC-LMB-010-A
  test("TC-LMB-010-A - Validasi tenggat dan link kosong", async ({ page }) => {
    await mockContestList(page, []);
    await openManageLomba(page);

    await page
      .getByRole("button", {
        name: /Tambah Info Lomba/i,
      })
      .click();

    await page
      .getByPlaceholder(/Contoh: IEEEtreme/i)
      .fill("Pengujian Validasi");

    await page
      .getByRole("button", {
        name: "Simpan & Publikasikan",
      })
      .click();

    await expect(page.getByText("Tenggat lomba wajib diisi.")).toBeVisible();

    await page.locator('input[type="date"]').fill("2099-12-31");

    await page
      .getByRole("button", {
        name: "Simpan & Publikasikan",
      })
      .click();

    await expect(page.getByText("Link tujuan wajib diisi.")).toBeVisible();
  });

  // TC-LMB-011-A
  test("TC-LMB-011-A - Validasi link tujuan tidak valid", async ({ page }) => {
    await mockContestList(page, []);

    await page.route("**/api/contest", async (route) => {
      if (route.request().method() === "POST") {
        await route.fulfill({
          status: 400,
          contentType: "application/json",
          body: JSON.stringify({
            success: false,
            message: "Link tujuan harus berupa URL valid.",
          }),
        });
      } else {
        await route.continue();
      }
    });

    await openManageLomba(page);

    await page
      .getByRole("button", {
        name: /Tambah Info Lomba/i,
      })
      .click();

    await page
      .getByPlaceholder(/Contoh: IEEEtreme/i)
      .fill("Pengujian Link Tidak Valid");

    await page.locator('input[type="date"]').fill("2099-12-31");

    await page.getByPlaceholder(/https:\/\/contoh.com/i).fill("abc");

    await page.locator('input[type="file"]').setInputFiles(posterPng);

    await page
      .getByRole("button", {
        name: "Simpan & Publikasikan",
      })
      .click();

    await expect(page.getByText("Gagal Menyimpan")).toBeVisible();

    await expect(
      page.getByText("Link tujuan harus berupa URL valid."),
    ).toBeVisible();
  });

  // TC-LMB-012-A
  test("TC-LMB-012-A - Upload poster dengan format tidak didukung", async ({
    page,
  }) => {
    await mockContestList(page, []);

    await page.route("**/api/contest", async (route) => {
      if (route.request().method() === "POST") {
        await route.fulfill({
          status: 400,
          contentType: "application/json",
          body: JSON.stringify({
            success: false,
            message: "Format file tidak didukung.",
          }),
        });
      } else {
        await route.continue();
      }
    });

    await openManageLomba(page);

    await page
      .getByRole("button", {
        name: /Tambah Info Lomba/i,
      })
      .click();

    await page
      .getByPlaceholder(/Contoh: IEEEtreme/i)
      .fill("Pengujian Poster Tidak Valid");

    await page.locator('input[type="date"]').fill("2099-12-31");

    await page
      .getByPlaceholder(/https:\/\/contoh.com/i)
      .fill("https://example.com");

    await page.locator('input[type="file"]').setInputFiles({
      name: "dokumen.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4 file pengujian"),
    });

    await page
      .getByRole("button", {
        name: "Simpan & Publikasikan",
      })
      .click();

    await expect(page.getByText("Gagal Menyimpan")).toBeVisible();
    await expect(page.getByText("Format file tidak didukung.")).toBeVisible();
  });

  // TC-LMB-013-A
  test("TC-LMB-013-A - Edit informasi lomba", async ({ page }) => {
    const oldContest = makeContest(
      "TEST-013",
      "Lomba Sebelum Edit",
      "2099-12-31",
      true,
    );

    await mockContestList(page, [oldContest]);

    const revisedTitle = "Lomba Setelah Edit";

    await page.route("**/api/contest/**", async (route) => {
      if (route.request().method() === "PUT") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            message: "Berhasil diperbarui",
            data: {
              ...oldContest,
              title: revisedTitle,
              deadline: "2099-11-30",
              link: "https://example.com/revisi",
            },
          }),
        });
      } else {
        await route.continue();
      }
    });

    await openManageLomba(page);

    const card = page.locator("article").filter({
      hasText: oldContest.title,
    });

    await card.getByRole("button", { name: "Edit" }).click();

    await expect(
      page.getByRole("heading", { name: "Edit Info Lomba" }),
    ).toBeVisible();

    await page.getByPlaceholder(/Contoh: IEEEtreme/i).fill(revisedTitle);
    await page.locator('input[type="date"]').fill("2099-11-30");

    await page
      .getByPlaceholder(/https:\/\/contoh.com/i)
      .fill("https://example.com/revisi");

    await page
      .getByRole("button", {
        name: "Simpan Perubahan",
      })
      .click();

    const revisedCard = page.locator("article").filter({
      hasText: revisedTitle,
    });

    await expect(revisedCard).toBeVisible();

    await expect(
      page.locator("article").filter({ hasText: oldContest.title }),
    ).toHaveCount(0);
  });

  // TC-LMB-014-A
  test("TC-LMB-014-A - Ubah status Tampil dan Sembunyi", async ({ page }) => {
    const draftContest = makeContest(
      "TEST-014",
      "Lomba Uji Toggle",
      "2099-12-31",
      false,
    );

    await mockContestList(page, [draftContest]);

    await page.route("**/api/contest/**", async (route) => {
      if (route.request().method() === "PUT") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            message: "Status berhasil diubah",
            data: {
              ...draftContest,
              isDisplayed: true,
            },
          }),
        });
      } else {
        await route.continue();
      }
    });

    await openManageLomba(page);

    const card = page.locator("article").filter({
      hasText: draftContest.title,
    });

    await expect(card.getByText("Draft")).toBeVisible();

    await card
      .getByRole("button", {
        name: "Ubah status tayang",
      })
      .click();

    await expect(card.getByText("Tayang")).toBeVisible();
    await expect(card.getByText("Tampil")).toBeVisible();

    await page
      .getByRole("button", {
        name: "Tayang di User",
      })
      .click();

    await expect(card).toBeVisible();
  });

  // TC-LMB-015-A
  test("TC-LMB-015-A - Hapus informasi lomba", async ({ page }) => {
    const contest = makeContest(
      "TEST-015",
      "Lomba Uji Hapus",
      "2099-12-31",
      true,
    );

    await mockContestList(page, [contest]);

    await page.route("**/api/contest/**", async (route) => {
      if (route.request().method() === "DELETE") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            message: "Data berhasil dihapus",
          }),
        });
      } else {
        await route.continue();
      }
    });

    await openManageLomba(page);

    const card = page.locator("article").filter({
      hasText: contest.title,
    });

    await card
      .getByRole("button", {
        name: "Hapus lomba",
      })
      .click();

    const dialog = page.getByRole("alertdialog");

    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(contest.title)).toBeVisible();

    await dialog
      .getByRole("button", {
        name: "Ya, Hapus",
      })
      .click();

    await expect(card).toHaveCount(0);
  });
});
