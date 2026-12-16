
import { test, expect } from "@playwright/test";

test("A-09-A - Admin menyembunyikan kategori Jabatan dalam Organisasi", async ({
    page,
}) => {
    let isDisplayed = true;
    let updateRequestReceived = false;

    const groupId = "group-jabatan";
    const categoryId = "category-jabatan";

    // Mock API untuk mengambil data kategori
    await page.route("**/api/admin/groups", async (route) => {
        await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({
                success: true,
                data: [
                    {
                        id: groupId,
                        title: "Organisasi",
                        order: 1,
                        categories: [
                            {
                                id: categoryId,
                                title: "Jabatan dalam Organisasi",
                                isDisplayed,
                                order: 1,
                            },
                        ],
                    },
                ],
            }),
        });
    });

    // Mock API untuk mengubah visibilitas kategori
    await page.route(
        `**/api/admin/groups/${groupId}/categories/${categoryId}`,
        async (route) => {
            if (route.request().method() === "PUT") {
                const requestBody = route.request().postDataJSON();

                expect(requestBody.isDisplayed).toBe(false);

                updateRequestReceived = true;
                isDisplayed = requestBody.isDisplayed;

                await route.fulfill({
                    status: 200,
                    contentType: "application/json",
                    body: JSON.stringify({
                        success: true,
                        message: "Category berhasil diperbarui",
                        data: {
                            id: categoryId,
                            title: "Jabatan dalam Organisasi",
                            isDisplayed,
                        },
                    }),
                });
            } else {
                await route.continue();
            }
        }
    );

    // Membuka halaman Manajemen Prestasi
    await page.goto("/admin/manage/prestasi");

    // Memastikan kategori awalnya ditampilkan
    const visibilitySwitch = page.getByRole("switch", {
        name: "Tampil di menu user (klik untuk sembunyikan)",
    });

    await expect(visibilitySwitch).toBeVisible();
    await expect(visibilitySwitch).toHaveAttribute(
        "aria-checked",
        "true"
    );

    // Admin menyembunyikan kategori
    await visibilitySwitch.click();

    // Memastikan request PUT berhasil dikirim
    expect(updateRequestReceived).toBe(true);

    // Memastikan kategori berubah menjadi tersembunyi
    const hiddenSwitch = page.getByRole("switch", {
        name: "Disembunyikan dari menu user (klik untuk tampilkan)",
    });

    await expect(hiddenSwitch).toBeVisible();
    await expect(hiddenSwitch).toHaveAttribute(
        "aria-checked",
        "false"
    );
});
