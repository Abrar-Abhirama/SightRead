import { expect, test } from "@playwright/test";

test("pengaturan tema dan ukuran huruf tetap setelah reload", async ({ page }) => {
  await page.goto("/settings");

  await page.getByLabel("Gelap").check();
  await page.getByLabel("Sangat besar").check();

  await page.reload();

  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute("data-font-size", "xlarge");
  await expect(page.getByLabel("Gelap")).toBeChecked();
});

test("tombol lewati ke konten bisa diakses dengan keyboard", async ({ page }) => {
  await page.goto("/");

  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Lewati ke konten utama" });
  await expect(skip).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(page.locator("#konten")).toBeFocused();
});

test("semua navigasi utama dapat dicapai lewat Tab", async ({ page }) => {
  await page.goto("/");

  const navLinks = page.getByRole("navigation", { name: "Navigasi utama" }).getByRole("link");
  const count = await navLinks.count();
  const reached: string[] = [];

  await page.keyboard.press("Tab");
  for (let step = 0; step < count + 4; step += 1) {
    const focusedText = await page.evaluate(() => document.activeElement?.textContent ?? "");
    reached.push(focusedText.trim());
    await page.keyboard.press("Tab");
  }

  expect(reached).toContain("Pengaturan");
  expect(reached).toContain("Riwayat OCR");
});
