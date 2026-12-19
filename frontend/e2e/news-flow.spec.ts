import { expect, test } from "@playwright/test";

test("daftar berita tampil, dapat dicari, dan membuka detail", async ({ page }) => {
  await page.goto("/news");

  await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible({ timeout: 30_000 });

  await page.getByLabel("Cari berita").fill("zzzz-tidak-ada");
  await expect(page.getByText("Tidak ada berita yang cocok")).toBeVisible({ timeout: 15_000 });

  await page.getByLabel("Cari berita").fill("");
  await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible({ timeout: 15_000 });
  await page.getByRole("heading", { level: 2 }).first().getByRole("link").click();

  await expect(page).toHaveURL(/\/news\/[0-9a-f]{16}$/);
  await expect(page.getByRole("link", { name: /Baca artikel asli/ })).toHaveAttribute(
    "href",
    /^https:\/\//,
  );
});
